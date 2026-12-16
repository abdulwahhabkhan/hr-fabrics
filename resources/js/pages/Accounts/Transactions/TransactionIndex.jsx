import React from 'react';
import { PageContent, PageFilters, PageHeader } from '@/components/page.jsx';
import { Panel, PanelBody, PanelHeader } from '@/components/panel/panel';
import { Head, usePage } from '@/util/Inertia';
import { NumberFormat } from '@/util/NumberFormat';
import SummaryStat from '@/components/SummaryStat.jsx';
import NoData from '@/components/NoData.jsx';
import Print from '@/components/button/Print.jsx';
import TransactionFilter from '@/pages/Accounts/Transactions/TransactionFilter';
import TransactionTable from '@/components/accounts/TransactionTable';
import { Moment } from '@/components/Moment';
import { settings } from '@/config/page-settings';

const Amount = ({ value }) => (
    <NumberFormat displayType="text" value={value} thousandSeparator />
);

const TransactionIndex = () => {
    const { account, transactions, totals, canView, filters, appName, types } =
        usePage().props;
    const typeNames = types
        .filter(({ id }) => filters.types.includes(id))
        .map(({ name }) => name);
    const balance = totals.debit - totals.credit;

    return (
        <>
            <Head title="Account Transactions" />
            <PageHeader
                title="Account Transactions"
                description={
                    account
                        ? `${account.name}${account.city ? ', ' + account.city : ''}`
                        : undefined
                }
                buttons={account && <Print />}
            />
            <PageFilters>
                <TransactionFilter />
            </PageFilters>
            <PageContent className="hf-transaction-report">
                {!account ? (
                    <NoData
                        icon="solar:user-id-bold-duotone"
                        label="Select an account to see its transactions."
                        description="The current month is shown by default; change the date range, voucher types or keyword as needed."
                    />
                ) : (
                    <>
                        <div className="hf-transaction-print-title d-none d-print-block">
                            <div className="hf-transaction-print-company">
                                {appName}
                            </div>
                            <h1>Account Transactions</h1>
                            <div className="hf-transaction-print-meta">
                                <strong>
                                    {account.name}
                                    {account.city ? ', ' + account.city : ''}
                                </strong>
                                <span>
                                    <Moment
                                        format={settings.DATE_FORMAT}
                                        date={filters.start_date}
                                    />{' '}
                                    to{' '}
                                    <Moment
                                        format={settings.DATE_FORMAT}
                                        date={filters.end_date}
                                    />
                                </span>
                                {typeNames.length > 0 && (
                                    <span>Types: {typeNames.join(', ')}</span>
                                )}
                                {filters.keyword && (
                                    <span>Keyword: “{filters.keyword}”</span>
                                )}
                            </div>
                        </div>
                        <div className="hf-order-summary mb-3 hidden-print">
                            <SummaryStat
                                icon="solar:document-text-bold-duotone"
                                label="Vouchers"
                            >
                                {transactions.length}
                            </SummaryStat>
                            <SummaryStat
                                icon="solar:card-receive-bold-duotone"
                                label="Total debit"
                            >
                                <Amount value={totals.debit} />
                            </SummaryStat>
                            <SummaryStat
                                icon="solar:card-send-bold-duotone"
                                label="Total credit"
                            >
                                <Amount value={totals.credit} />
                            </SummaryStat>
                            <SummaryStat
                                icon="solar:wad-of-money-bold-duotone"
                                label={`Net (${balance < 0 ? 'Cr' : 'Dr'})`}
                                tone={balance < 0 ? 'danger' : 'brand'}
                            >
                                <Amount value={Math.abs(balance)} />
                            </SummaryStat>
                        </div>
                        <Panel className="hf-table-panel">
                            <PanelHeader
                                heading={`Transactions (${transactions.length})`}
                            />
                            <PanelBody>
                                <TransactionTable
                                    transactions={transactions}
                                    totals={totals}
                                    canView={canView}
                                />
                                {transactions.length === 0 && (
                                    <NoData label="No transactions found for this account and filters." />
                                )}
                            </PanelBody>
                        </Panel>
                    </>
                )}
            </PageContent>
        </>
    );
};

export default TransactionIndex;
