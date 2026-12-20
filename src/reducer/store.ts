import {combineReducers, configureStore, createAction, type UnknownAction} from "@reduxjs/toolkit";
import {headerInitialState, headerReducer} from "./header.ts";
import {useDispatch, useSelector} from "react-redux";
import {businessInitialState, businessReducer} from "./business.ts";
import {reportsInitialState, reportsReducer} from "./reports.ts";

// dispatched on logout: every slice goes back to its initial state
export const loggedOut = createAction('loggedOut')

const appReducer = combineReducers({
    header: headerReducer.reducer,
    business: businessReducer.reducer,
    reports: reportsReducer.reducer
})

type AppState = ReturnType<typeof appReducer>

const rootReducer = (state: AppState | undefined, action: UnknownAction): AppState => {
    if (loggedOut.match(action)) {
        return {
            header: headerInitialState,
            business: businessInitialState,
            reports: reportsInitialState
        }
    }

    return appReducer(state, action)
}

export const store = configureStore({
    reducer: rootReducer
})

// Add these two lines at the bottom:
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
