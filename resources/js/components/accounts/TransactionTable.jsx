import React from 'react';
import cx from 'classnames';
import { Icon } from '@iconify/react';
import { InertiaLink } from '@/util/Inertia';
import { Moment } from '@/components/Moment';
import { settings } from '@/config/page-settings';
import { NumberFormat } from '@/util/NumberFormat';
import journals from '@/routes/accounts/journals';

export const TYPE_OPTIONS = {
    journal: { tone: 'tone-navy', icon: 'solar:notebook-bold-duotone' },
    purchases: { tone: 'tone-gold', icon: 'solar:box-bold-duotone' },
    sales: { tone: 'tone-green', icon: 'solar:cart-large-2-bold-duotone' },
};

function Amount({ value }) {
    if (!(value > 0)) {
        return <span className="hf-muted-value">—</span>;
    }

    return <NumberFormat displayType="text" value={value} thousandSeparator />;
}

/**
 * Account transactions: one row per voucher with the selected account's debit
 * and credit, and the totals in the footer.
 */
export default function TransactionTable({ transactions, totals, canView }) {
    const balance = totals.debit - totals.credit;

    return (
        <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 hf-list-table hf-journal-table hf-transaction-table">
                <thead>
                    <tr>
                        <th className="w-1">#</th>
                        <th className="w-1">Date</th>
                        <th className="w-1">Voucher</th>
                        <th className="w-1">Type</th>
                        <th>Description</th>
                        <th className="w-1 text-end">Debit</th>
                        <th className="w-1 text-end">Credit</th>
                    </tr>
                </thead>
                <tbody>
                    {transactions.map((transaction, index) => {
                        const type = TYPE_OPTIONS[transaction.head];

                        return (
                            <tr key={transaction.id}>
                                <td className="hf-muted-value">{index + 1}</td>
                                <td className="text-nowrap">
                                    <Moment
                                        format={settings.DATE_FORMAT}
                                        date={transaction.date}
                                    />
                                </td>
                                <td className="text-nowrap hf-mono">
                                    {canView ? (
                                        <InertiaLink
                                            href={journals.show(transaction.id)}
                                            className="hf-link hf-cell-title"
                                        >
                                            {transaction.reference_no}
                                        </InertiaLink>
                                    ) : (
                                        <span className="hf-cell-title">
                                            {transaction.reference_no}
                                        </span>
                                    )}
                                </td>
                                <td>
                                    <span
                                        className={`hf-pill ${type?.tone ?? 'tone-slate'}`}
                                    >
                                        <Icon
                                            className="hidden-print"
                                            icon={
                                                type?.icon ??
                                                'solar:document-bold-duotone'
                                            }
                                        />{' '}
                                        {transaction.head}
                                    </span>
                                </td>
                                <td className="hf-transaction-detail">
                                    {transaction.detail || (
                                        <span className="hf-muted-value">
                                            —
                                        </span>
                                    )}
                                </td>
                                <td
                                    className={cx(
                                        'num text-end text-nowrap hf-amount-cell',
                                        { 'is-debit': transaction.debit > 0 },
                                    )}
                                >
                                    <Amount value={transaction.debit} />
                                </td>
                                <td
                                    className={cx(
                                        'num text-end text-nowrap hf-amount-cell',
                                        { 'is-credit': transaction.credit > 0 },
                                    )}
                                >
                                    <Amount value={transaction.credit} />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
                {transactions.length > 0 && (
                    <tfoot>
                        <tr className="fw-bold">
                            <td colSpan="5" className="text-end">
                                <span className="hf-muted-value fw-normal me-3">
                                    Net{' '}
                                    <NumberFormat
                                        displayType="text"
                                        value={Math.abs(balance)}
                                        thousandSeparator
                                    />{' '}
                                    {balance < 0 ? 'Cr' : 'Dr'}
                                </span>
                                Total
                            </td>
                            <td className="num text-end text-nowrap">
                                <NumberFormat
                                    displayType="text"
                                    value={totals.debit}
                                    thousandSeparator
                                />
                            </td>
                            <td className="num text-end text-nowrap">
                                <NumberFormat
                                    displayType="text"
                                    value={totals.credit}
                                    thousandSeparator
                                />
                            </td>
                        </tr>
                    </tfoot>
                )}
            </table>
        </div>
    );
}
