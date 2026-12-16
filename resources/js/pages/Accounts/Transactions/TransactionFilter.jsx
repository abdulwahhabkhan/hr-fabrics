import React, { useEffect, useRef, useState } from 'react';
import { Inertia, usePage } from '@/util/Inertia';
import pickBy from 'lodash/pickBy';
import { FormControl, ToggleButton, ToggleButtonGroup } from 'react-bootstrap';
import { Icon } from '@iconify/react';
import StyledSelect from '@/components/StyledSelect';
import DateRangePicker from '@/components/DateRangePicker';
import { TYPE_OPTIONS } from '@/components/accounts/TransactionTable';

/**
 * Account, date range, voucher type and keyword filters for the account
 * transactions page. Account, dates and types reload the list as soon as they
 * change; the keyword applies on Enter, and its clear icon removes it.
 */
export default function TransactionFilter() {
    const { accounts, types, filters } = usePage().props;
    const [values, setValues] = useState({
        account: filters.account || '',
        start_date: filters.start_date || '',
        end_date: filters.end_date || '',
        types: filters.types || [],
        keyword: filters.keyword || '',
    });
    const [keywordDraft, setKeywordDraft] = useState(filters.keyword || '');

    const load = (nextValues) => {
        const query = pickBy(nextValues, (value) =>
            Array.isArray(value) ? value.length > 0 : Boolean(value),
        );
        Inertia.get(window.location.pathname, query, {
            replace: true,
            preserveState: true,
        });
    };

    const update = (changes) =>
        setValues((current) => ({ ...current, ...changes }));

    const isFirstRender = useRef(true);
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        if (!values.start_date || !values.end_date) {
            return;
        }
        const timeoutId = setTimeout(() => load(values), 0);
        return () => clearTimeout(timeoutId);
    }, [values]);

    const selectedAccount =
        accounts.find((account) => account.id === Number(values.account)) ??
        null;

    return (
        <form
            className="default-search hidden-print d-flex flex-wrap align-items-center gap-2 mb-3"
            onSubmit={(event) => event.preventDefault()}
        >
            <div style={{ minWidth: 300, flex: '1 1 300px' }}>
                <StyledSelect
                    value={selectedAccount}
                    options={accounts}
                    placeholder="Select account…"
                    getOptionValue={(option) => option.id}
                    getOptionLabel={(option) =>
                        option.name + (option.city ? ', ' + option.city : '')
                    }
                    onChange={(option) => update({ account: option?.id ?? '' })}
                    autoFocus={!values.account}
                    isClearable
                />
            </div>
            <div style={{ flex: '0 1 380px' }}>
                <DateRangePicker
                    startDate={values.start_date}
                    endDate={values.end_date}
                    onChangeStart={(start) => update({ start_date: start })}
                    onChangeEnd={(end) => update({ end_date: end })}
                />
            </div>
            <ToggleButtonGroup
                type="checkbox"
                className="hf-segmented"
                value={values.types}
                onChange={(selected) => update({ types: selected })}
            >
                {types.map(({ id, name }) => (
                    <ToggleButton
                        key={id}
                        id={`transaction-type-${id}`}
                        value={id}
                        variant="light"
                        className={TYPE_OPTIONS[id]?.tone ?? 'tone-slate'}
                    >
                        <Icon
                            icon={
                                TYPE_OPTIONS[id]?.icon ??
                                'solar:document-bold-duotone'
                            }
                        />
                        {name}
                    </ToggleButton>
                ))}
            </ToggleButtonGroup>
            <div className="position-relative" style={{ flex: '0 1 260px' }}>
                <FormControl
                    type="text"
                    name="keyword"
                    placeholder="Search in detail…"
                    autoComplete="off"
                    className="input-white"
                    style={{
                        paddingRight: keywordDraft ? '2rem' : undefined,
                    }}
                    value={keywordDraft}
                    onChange={(event) => setKeywordDraft(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            update({ keyword: keywordDraft.trim() });
                        }
                    }}
                />
                {keywordDraft && (
                    <button
                        type="button"
                        className="btn btn-link p-0 position-absolute top-50 end-0 translate-middle-y me-2 lh-1 text-muted"
                        title="Clear keyword"
                        aria-label="Clear keyword"
                        onClick={() => {
                            setKeywordDraft('');
                            update({ keyword: '' });
                        }}
                    >
                        <Icon icon="solar:close-circle-bold-duotone" />
                    </button>
                )}
            </div>
        </form>
    );
}
