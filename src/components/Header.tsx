import {useEffect, useState, type MouseEvent} from "react";
import {loggedOut, useAppDispatch, useAppSelector} from "../reducer/store.ts";
import {filterExpiredErrors, setLocation} from "../reducer/header.ts";
import {getServr} from "../server/servr.ts";
import {Location} from "../data.ts";

export const Header = () => {
    const [menuOpen, setMenuOpen] = useState(false)

    const dispatch = useAppDispatch()

    useEffect(() => {
        const interval = setInterval(() => {
            dispatch(filterExpiredErrors())
        }, 500)

        return () => clearInterval(interval)
    }, [dispatch])

    const logout = async (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()

        try {
            dispatch(loggedOut())

            // attempt to log out on the server side, to delete the cookie
            await getServr().logout()
        } catch (e: unknown) {

            // do nothing just log the error
            console.log(`error while logging out: ${e instanceof Error ? e.message : String(e)}`)
        }
    }

    const transactions = (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        dispatch(setLocation(Location.transactions))
    }

    const accounts = (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        dispatch(setLocation(Location.accounts))
    }

    const groups = (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        dispatch(setLocation(Location.groups))
    }

    const reports = (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        dispatch(setLocation(Location.reports))
    }

    const upload = (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        dispatch(setLocation(Location.csv))
    }

    const cash = (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        dispatch(setLocation(Location.cash))
    }

    const errors = useAppSelector((store) => store.header.errors)
    const hasErrors = errors?.length > 0

    const loggedUser = useAppSelector((store) => store.header.loggedUser)
    const isLogged = loggedUser !== null
    let loginMessage = 'not logged in'

    if (isLogged) {
        loginMessage = `${loggedUser.name} (${loggedUser.login})`
    }

    return (
        <>
            <header className="header">
                <div className="header-content">
                    <div className="header-top">
                        <button className={`menu-toggle${menuOpen ? ' active' : ''}`} id="menuToggle" onClick={() => setMenuOpen(!menuOpen)}>
                            <span></span>
                            <span></span>
                            <span></span>
                        </button>
                        <div className="logo"></div>
                    </div>
                    <nav className={`menu${menuOpen ? ' active' : ''}`} id="menu">
                        {
                            isLogged && <ul onClick={() => setMenuOpen(false)}>
                            <li><a href="#" onClick={logout}>Logout</a></li>
                            <li><a href="#" onClick={transactions}>Transactions</a></li>
                            <li><a href="#" onClick={accounts}>Accounts</a></li>
                            <li><a href="#" onClick={groups}>Groups</a></li>
                            <li><a href="#" onClick={reports}>Reports</a></li>
                            <li><a href="#" onClick={upload}>Upload CSV</a></li>
                            <li><a href="#" onClick={cash}>Cash</a></li>
                        </ul>
                        }
                    </nav>
                </div>
                <div className="user">{loginMessage}</div>
            </header>
            {hasErrors && <div className="error">
                {errors.map(error => error.message).map((msg, index) => <div key={index}>{msg}</div>)}
            </div>}
        </>
    );
}
