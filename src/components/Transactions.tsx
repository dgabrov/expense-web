import {useAppDispatch, useAppSelector} from "../reducer/store.ts";
import {setAssignTransactions, setDeleteTransactions, setEditTransaction, setSelectedTransactions, setTransactionFilter, setTransactions} from "../reducer/business.ts";
import {useEffect, useState, type MouseEvent} from "react";
import {Location} from "../data.ts";
import type {Account, CompleteGroup, SearchData, Transaction} from "../data.ts";
import {getServr} from "../server/servr.ts";
import {formatDate, getCategoryName, parseAmount, parseLongDate, processError} from "../util/util.ts";
import {addError, setLocation} from "../reducer/header.ts";
import {v7} from "uuid";

export const Transactions = () => {
    const transactions = useAppSelector((store) => store.business.transactions)
    const selected = useAppSelector((store) => store.business.selected)
    const dispatch = useAppDispatch()

    const [accounts, setAccounts] = useState<Account[]>([])
    const [completeGroups, setCompleteGroups] = useState<CompleteGroup[]>([])

    const {search, dateFrom, dateTo, amountFrom, amountTo, accountFilter} = useAppSelector((store) => store.business.transactionFilter)

    useEffect(() => {
        getServr().getAccounts().then((list) => setAccounts(list))
        getServr().getCompleteGroups().then((list) => setCompleteGroups(list))
    }, [])

    const allSelected = transactions.length > 0 && transactions.every((transaction) => selected.includes(transaction.id))

    const accountName = (id: string) => accounts.find((account) => account.id === id)?.name ?? ''

    const toggleAll = () => {
        dispatch(setSelectedTransactions(allSelected ? [] : transactions.map((transaction) => transaction.id)))
    }

    const toggleOne = (id: string) => {
        dispatch(setSelectedTransactions(
            selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]
        ))
    }

    const searchTransactions = async () => {
        try {
            const searchData: SearchData = {
                search: search.trim() || null,
                accountFilter: accountFilter.trim() || null,
                dateFrom: dateFrom.trim() ? parseLongDate(dateFrom) : null,
                dateTo: dateTo.trim() ? parseLongDate(dateTo) : null,
                amountFrom: parseAmount(amountFrom),
                amountTo: parseAmount(amountTo)
            }

            dispatch(setTransactions(await getServr().searchTransactions(searchData)))
        } catch (e: unknown) {
            processError(dispatch, e)
        }
    }

    const addTransaction = () => {
        // new transaction, the id is generated here
        const newId = v7();

        dispatch(setEditTransaction({id: newId, adding: true}))
        dispatch(setLocation(Location.editTransaction))
    }

    const selectUnassigned = () => {
        // select only the transactions without a category (empty or null), the list itself is not changed
        const unassignedIds = transactions
            .filter((transaction) => !transaction.categoryId)
            .map((transaction) => transaction.id)

        dispatch(setSelectedTransactions(unassignedIds))
    }

    const trimTransactions = () => {
        // keep only the selected ones on screen, the selection itself stays as it is
        const filteredTransactions = transactions.filter((transaction) => selected.includes(transaction.id));

        dispatch(setTransactions(filteredTransactions))
    }

    const duplicateTransactions = () => {
        // group by account, date, amount and name (not the category); every member of a group with more than one entry is a duplicate
        const groups = new Map<string, Transaction[]>()

        for (const transaction of transactions) {
            const key = JSON.stringify([transaction.accountId, transaction.date, transaction.amount.toFixed(2), transaction.name])
            groups.set(key, [...(groups.get(key) ?? []), transaction])
        }

        const duplicates = [...groups.values()]
            .filter((group) => group.length > 1)
            .flat()

        if (duplicates.length === 0) {
            dispatch(addError('no duplicates found'))
            return
        }

        // keep only the duplicates on screen, the selection itself stays as it is
        dispatch(setTransactions(duplicates))
    }

    const clear = () => {
        // only the list and the selection, the search fields stay as they are
        dispatch(setTransactions([]))
        dispatch(setSelectedTransactions([]))
    }

    const editTransaction = (id: string) => {
        return (ev: MouseEvent<HTMLAnchorElement>) => {
            ev.preventDefault()

            // existing transaction, not adding
            dispatch(setEditTransaction({id: id, adding: false}))
            dispatch(setLocation(Location.editTransaction))
        }
    }

    const assignTransactions = () => {
        if (selected.length === 0) {
            dispatch(addError('Please select at least one transaction to assign'))
            return
        }

        // hand the selected transactions over to the assign page
        dispatch(setAssignTransactions(transactions.filter((transaction) => selected.includes(transaction.id))))
        dispatch(setLocation(Location.assign))
    }

    const removeTransactions = () => {
        if (selected.length == 0) {
            dispatch(addError('Please select at least one transaction to delete'))
            return
        }

        // hand the selected transactions over to the confirmation screen
        dispatch(setDeleteTransactions(transactions.filter((transaction) => selected.includes(transaction.id))))
        dispatch(setLocation(Location.cDelTransaction))
    }

    return (
        <div className="container">

            <h1>Transactions</h1>
            <div className="search-filters">
                <div className="search-field">
                    <label>Search:</label>
                    <input type="text" placeholder="Search transactions" value={search} onChange={(e) => dispatch(setTransactionFilter({search: e.target.value}))}/>
                </div>
                <div className="search-field search-field-range">
                    <label>Date:</label>
                    <div className="input-range">
                        <input type="text" placeholder="From" value={dateFrom} onChange={(e) => dispatch(setTransactionFilter({dateFrom: e.target.value}))}/>
                        <span>-</span>
                        <input type="text" placeholder="To" value={dateTo} onChange={(e) => dispatch(setTransactionFilter({dateTo: e.target.value}))}/>
                    </div>
                </div>
                <div className="search-field search-field-range">
                    <label>Amount:</label>
                    <div className="input-range">
                        <input type="text" placeholder="From" value={amountFrom} onChange={(e) => dispatch(setTransactionFilter({amountFrom: e.target.value}))}/>
                        <span>-</span>
                        <input type="text" placeholder="To" value={amountTo} onChange={(e) => dispatch(setTransactionFilter({amountTo: e.target.value}))}/>
                    </div>
                </div>
                <div className="search-field">
                    <label>Account:</label>
                    <select value={accountFilter} onChange={(e) => dispatch(setTransactionFilter({accountFilter: e.target.value}))}>
                        <option value={''}>Please select account</option>
                        {accounts.map(account => <option key={account.id} value={account.id}>{account.name}</option>)}
                    </select>
                </div>
            </div>
            <div className="button-group">
                <button className="filter-btn" onClick={searchTransactions}>Search</button>
                <span className="button-separator"/>
                <button className="filter-btn" onClick={addTransaction}>Add</button>
                <button className="filter-btn" onClick={removeTransactions}>Remove</button>
                <span className="button-separator"/>
                <button className="filter-btn" onClick={trimTransactions}>Trim</button>
                <button className="filter-btn" onClick={clear}>Clear</button>
                <span className="button-separator"/>
                <button className="filter-btn" onClick={selectUnassigned}>Unassigned</button>
                <button className="filter-btn" onClick={assignTransactions}>Assign</button>
                <span className="button-separator"/>
                <button className="filter-btn" onClick={duplicateTransactions}>Duplicates</button>
            </div>
            <table>
                <thead>
                <tr>
                    <td><input type="checkbox" checked={allSelected} onChange={toggleAll}/></td>
                    <td>Account</td>
                    <td>Date</td>
                    <td className="num">Amount</td>
                    <td>Name</td>
                    <td>Category</td>
                    <td>Edit</td>
                </tr>
                </thead>
                <tbody>
                {transactions.length === 0 && <tr><td colSpan={7}>no items...</td></tr>}
                {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                        <td><input type="checkbox" checked={selected.includes(transaction.id)} onChange={() => toggleOne(transaction.id)}/></td>
                        <td>{accountName(transaction.accountId)}</td>
                        <td>{formatDate(transaction.date)}</td>
                        <td className="num">{transaction.amount.toFixed(2)}</td>
                        <td>{transaction.name}</td>
                        <td>{getCategoryName(transaction.categoryId, completeGroups)}</td>
                        <td><a href='#' onClick={editTransaction(transaction.id)}>edit</a></td>
                    </tr>
                ))}
                </tbody>
            </table>

        </div>
    )
}
