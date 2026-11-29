import type {Group} from "../../data.ts";
import type {ReportGroupResponse} from "./report-data.ts";
import {formatWholeAmount} from "../../util/util.ts";

type ReportGroupProps = {
    groupReport: ReportGroupResponse
    groups: Group[]
    // called when a month value is clicked; groupId is empty for entries without a group
    onValueClick: (month: number, year: number, groupId: string) => void
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Months are compared as one number (year * 12 + month index), so a range can be walked month by month
const monthKey = (year: number, month: number) => year * 12 + (month - 1)

const monthLabel = (key: number) => `${MONTH_NAMES[key % 12]} ${Math.floor(key / 12)}`

type Row = {
    id: string
    name: string
    values: number[]
    total: number
    average: number
}

const ReportGroup = ({groupReport, groups, onValueClick}: ReportGroupProps) => {
    const items = groupReport.items

    if (items.length === 0) {
        return (
            <table>
                <tbody>
                <tr><td>no items...</td></tr>
                </tbody>
            </table>
        )
    }

    // every month between the first and the last entry gets a column, even when it has no values
    const keys = items.map((item) => monthKey(item.year, item.month))
    const first = Math.min(...keys)
    const last = Math.max(...keys)
    const months: number[] = []
    for (let key = first; key <= last; key++) {
        months.push(key)
    }

    // groupId -> (month key -> summed amount)
    const amounts = new Map<string, Map<number, number>>()
    for (const item of items) {
        const byMonth = amounts.get(item.groupId) ?? new Map<number, number>()
        const key = monthKey(item.year, item.month)
        byMonth.set(key, (byMonth.get(key) ?? 0) + item.amount)
        amounts.set(item.groupId, byMonth)
    }

    // one row per group; entries without a group are shown in their own row
    const rowSources = groups.map((group) => ({id: group.id, name: group.name}))
    if (items.some((item) => item.groupId === '')) {
        rowSources.push({id: '', name: 'No group'})
    }

    const rows: Row[] = rowSources.map((source) => {
        const byMonth = amounts.get(source.id)
        // each cell is rounded to whole units first, so the totals are sums of the displayed values
        const values = months.map((key) => Math.round(byMonth?.get(key) ?? 0))
        const total = values.reduce((sum, value) => sum + value, 0)
        // average over all months in the range, rounded like the cells; zero when there are no months to divide by
        const average = months.length === 0 ? 0 : Math.round(total / months.length)

        return {id: source.id, name: source.name, values, total, average}
    }).filter((row) => row.values.some((value) => value !== 0))

    // sum of each column, including the total and average columns
    const columnSums = months.map((_, index) => rows.reduce((sum, row) => sum + row.values[index], 0))
    const totalSum = rows.reduce((sum, row) => sum + row.total, 0)
    const averageSum = rows.reduce((sum, row) => sum + row.average, 0)

    return (
        <table>
            <thead>
            <tr>
                <td>Group</td>
                {months.map((key) => <td className="num" key={key}>{monthLabel(key)}</td>)}
                <td className="num total-col">Total</td>
                <td className="num">Average</td>
            </tr>
            </thead>
            <tbody>
            {rows.map((row) => (
                <tr key={row.id}>
                    <td>{row.name}</td>
                    {row.values.map((value, index) => (
                        <td className="num" key={months[index]}>
                            <a href="#" onClick={(e) => {
                                e.preventDefault()
                                // inverse of monthKey: year is the quotient, month the remainder plus one
                                onValueClick((months[index] % 12) + 1, Math.floor(months[index] / 12), row.id)
                            }}>{formatWholeAmount(value)}</a>
                        </td>
                    ))}
                    <td className="num total-col">{formatWholeAmount(row.total)}</td>
                    <td className="num">{formatWholeAmount(row.average)}</td>
                </tr>
            ))}
            </tbody>
            <tfoot>
            <tr>
                <td>Total</td>
                {columnSums.map((sum, index) => <td className="num" key={months[index]}>{formatWholeAmount(sum)}</td>)}
                <td className="num">{formatWholeAmount(totalSum)}</td>
                <td className="num">{formatWholeAmount(averageSum)}</td>
            </tr>
            </tfoot>
        </table>
    )
}

export default ReportGroup
