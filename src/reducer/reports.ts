import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

export type ReportType = "group" | "category" | "last" | "list"

export interface ReportsStore {
    startMonth: string
    startYear: string
    endMonth: string
    endYear: string
    excludeNone: boolean
    reportType: ReportType
}

export const reportsInitialState : ReportsStore = {
    startMonth: '',
    startYear: '',
    endMonth: '',
    endYear: '',
    excludeNone: false,
    reportType: "group"
}

// only the given fields change, the others keep their values
const setReportFilterImpl = (store: ReportsStore, data: PayloadAction<Partial<ReportsStore>>) => {
    Object.assign(store, data.payload)
}

export const reportsReducer = createSlice({
    name: 'reports',
    initialState: reportsInitialState,
    reducers: {
        setReportFilter: setReportFilterImpl,
    }
})

export const {setReportFilter} = reportsReducer.actions
