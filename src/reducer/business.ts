import {createSlice, type PayloadAction} from "@reduxjs/toolkit";
import type {EditTransaction, Group, Transaction} from "../data.ts";

// the search fields of the transactions page, kept as typed
export interface TransactionFilter {
    search: string
    dateFrom: string
    dateTo: string
    amountFrom: string
    amountTo: string
    accountFilter: string
}

export interface BusinessStore {
    version: string
    group: Group | null
    deleteTransactions: Transaction[]
    editTransaction: EditTransaction
    transactions: Transaction[]
    assignTransactions: Transaction[]
    selected: string[]
    transactionFilter: TransactionFilter
}

export const businessInitialState : BusinessStore = {
    version: '',
    group: null,
    deleteTransactions: [],
    editTransaction: {adding: true, id: ''},
    transactions: [],
    assignTransactions: [],
    selected: [],
    transactionFilter: {
        search: '',
        dateFrom: '',
        dateTo: '',
        amountFrom: '',
        amountTo: '',
        accountFilter: ''
    }
}

// only the given fields change, the others keep their values
const setTransactionFilterImpl = (store: BusinessStore, data: PayloadAction<Partial<TransactionFilter>>) => {
    Object.assign(store.transactionFilter, data.payload)
}

const setVersionImpl = (store: BusinessStore, data: PayloadAction<string>)=> {
    store.version = data.payload
}

const setGroupImpl = (store: BusinessStore, data: PayloadAction<Group>) => {
    store.group = data.payload
}

const setDeleteTransactionsImpl = (store: BusinessStore, data: PayloadAction<Transaction[]>)=> {
    store.deleteTransactions = data.payload
}

const setEditTransactionImpl = (store: BusinessStore, data: PayloadAction<EditTransaction>)=> {
    store.editTransaction = data.payload
}

const setTransactionsImpl = (store: BusinessStore, data: PayloadAction<Transaction[]>) => {
    store.transactions = data.payload
}

const setAssignTransactionsImpl = (store: BusinessStore, data: PayloadAction<Transaction[]>) => {
    store.assignTransactions = data.payload
}

// sets the category of the transaction with the given id in both lists; an empty or null categoryId clears it
const setTransactionCategoryImpl = (store: BusinessStore, data: PayloadAction<{id: string, categoryId: string | null}>) => {
    const {id, categoryId} = data.payload
    const update = (txn: Transaction) => txn.id === id ? {...txn, categoryId} : txn

    store.transactions = store.transactions.map(update)
    store.assignTransactions = store.assignTransactions.map(update)
}

const addTransactionImpl = (store: BusinessStore, data: PayloadAction<Transaction>) => {
    store.transactions.push(data.payload)
}

const updateTransactionImpl = (store: BusinessStore, data: PayloadAction<Transaction>) => {
    const transaction = data.payload
    const id = transaction.id

    store.transactions = store.transactions.map((txn) => txn.id === id ? transaction : txn)
}

const deleteTransactionsImpl = (store: BusinessStore, data: PayloadAction<string[]>) => {
    const ids = data.payload

    store.transactions = store.transactions.filter((txn) => !ids.includes(txn.id))
}

const setSelectedTransactionsImpl = (store: BusinessStore, data: PayloadAction<string[]>)=> {
    store.selected = data.payload
}

export const businessReducer = createSlice({
    name: 'business',
    initialState: businessInitialState,
    reducers: {
        setVersion: setVersionImpl,
        setGroup: setGroupImpl,
        setDeleteTransactions: setDeleteTransactionsImpl,
        setEditTransaction: setEditTransactionImpl,
        setTransactions: setTransactionsImpl,
        setAssignTransactions: setAssignTransactionsImpl,
        setTransactionCategory: setTransactionCategoryImpl,
        addTransaction: addTransactionImpl,
        updateTransaction: updateTransactionImpl,
        deleteTransactions: deleteTransactionsImpl,
        setSelectedTransactions: setSelectedTransactionsImpl,
        setTransactionFilter: setTransactionFilterImpl,
    }
})

export const {
    setVersion,
    setGroup,
    setDeleteTransactions,
    setEditTransaction,
    setTransactions,
    setAssignTransactions,
    setTransactionCategory,
    addTransaction,
    updateTransaction,
    deleteTransactions,
    setSelectedTransactions,
    setTransactionFilter
} = businessReducer.actions
