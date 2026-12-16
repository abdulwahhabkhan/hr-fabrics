<?php

namespace App\Http\Controllers\Accounts;

use App\Enums\JournalHead;
use App\Http\Controllers\Controller;
use App\Http\Requests\Accounts\AccountTransactionRequest;
use App\Models\Accounts\Account;
use App\Models\Accounts\Journal;
use App\Models\Accounts\JournalLedger;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Every voucher posted to one account in a date range, optionally narrowed by voucher type and a keyword in the detail,
 * with the account's debit and credit totals.
 */
class AccountTransactionController extends Controller
{
    public function __invoke(AccountTransactionRequest $request): Response
    {
        $startDate = $request->startDate();
        $endDate = $request->endDate();
        $accountId = $request->accountId();
        $account = $accountId ? Account::query()->select(['id', 'name', 'address->city as city'])->find($accountId) : null;
        $transactions = $account ? $this->transactions($request, $account) : collect();

        return Inertia::render('Accounts/Transactions/TransactionIndex', [
            'accounts' => Account::query()->select(['id', 'name', 'address->city as city'])->orderBy('name')->get(),
            'types' => JournalHead::toOptions(),
            'account' => $account,
            'transactions' => $transactions,
            'totals' => [
                'debit' => (int) $transactions->sum('debit'),
                'credit' => (int) $transactions->sum('credit'),
            ],
            'filters' => [
                'account' => $account?->id,
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'types' => $request->types(),
                'keyword' => $request->keyword(),
            ],
            'canView' => $request->user()->can('accounts.journals.show'),
        ]);
    }

    /**
     * One row per voucher with the account's own debit and credit on it.
     *
     * @return Collection<int, array{id: int, reference_no: ?string, date: string, head: string, detail: ?string, debit: int, credit: int}>
     */
    private function transactions(AccountTransactionRequest $request, Account $account): Collection
    {
        $entries = JournalLedger::query()
            ->where('account_id', $account->id)
            ->postedBetween($request->startDate()->toDateString(), $request->endDate()->endOfDay()->toDateTimeString())
            ->headIn($request->types())
            ->detailContains($request->keyword())
            ->orderBy('posted_at')
            ->orderBy('id')
            ->get(['id', 'head', 'detail', 'posted_at', 'dr', 'cr'])
            ->groupBy('id');

        $referenceNumbers = Journal::query()->whereIn('id', $entries->keys())->pluck('reference_no', 'id');

        return $entries->map(function (Collection $rows, int $journalId) use ($referenceNumbers): array {
            $first = $rows->first();

            return [
                'id' => $journalId,
                'reference_no' => $referenceNumbers->get($journalId),
                'date' => $first->posted_at->toDateString(),
                'head' => $first->head,
                'detail' => $first->detail,
                'debit' => (int) $rows->sum('dr'),
                'credit' => (int) $rows->sum('cr'),
            ];
        })->values();
    }
}
