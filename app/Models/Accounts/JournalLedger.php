<?php

namespace App\Models\Accounts;

use App\Enums\AccountType;
use App\Enums\JournalHead;
use App\Models\Model;
use App\Models\Purchase\Purchase;
use App\Models\Purchase\PurchaseReturn;
use App\Models\Sales\Order;
use App\Models\Sales\SalesReturn;
use App\Services\AccountService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * @property-read float $total_dr
 * @property-read float $total_cr
 * @property float $debit
 * @property float $credit
 * @property float $opening_balance
 * @property float $closing_balance
 * @property float $balance
 * @property float $balance_150_days
 * @property string $url
 * @property string $detail
 * @property-read int $account_id
 * @property-read string $account
 * @property-read string $head
 * @property-read CarbonImmutable $posted_at
 * @property-read float $dr
 * @property-read float $cr
 * @property-read float $total_in
 * @property-read float $total_out
 * @property-read int $credit_limit
 * @property-read int $is_suspended
 * @property-read string $name
 * @property-read string $city
 * @property-read string $type
 * @property-read int $resource_id
 * @property-read string $resource_type
 */
class JournalLedger extends Model
{
    protected $table = 'journal_ledgers'; // view

    protected $casts = [
        'posted_at' => 'date:Y-m-d',
        'total_dr' => 'float',
        'total_cr' => 'float',
        'credit_limit' => 'integer',
        'is_suspended' => 'boolean',
    ];

    /**
     * @return HasOne<self, $this>
     */
    public function agentInfo(): HasOne
    {
        return $this->hasOne(self::class, 'id', 'id')
            ->where('type', AccountType::Agent->value);
    }

    /**
     * @return HasOne<JournalDetail, $this>
     */
    public function customerPayment(): HasOne
    {
        return $this->hasOne(JournalDetail::class, 'account_id', 'account_id')
            ->where('dr', '>', '0');
    }

    /**
     * @return HasOne<self, $this>
     */
    public function latestDebit(): HasOne
    {
        return $this->hasOne(self::class, 'id', 'last_debit_id')->where('dr', '>', 0);
    }

    /**
     * @return HasOne<self, $this>
     */
    public function latestCredit(): HasOne
    {
        return $this->hasOne(self::class, 'id', 'last_credit_id')->where('cr', '>', 0);
    }

    #[Scope]
    protected function lastDebit(Builder $query): void
    {
        $query->selectRaw('max(case when dr > 0 then id else 0 end) as last_debit_id')
            ->with('latestDebit');
    }

    #[Scope]
    protected function lastCredit(Builder $query): void
    {
        $query->selectRaw('max(case when cr > 0 then id else 0 end) as last_credit_id')
            ->with('latestCredit');
    }

    #[Scope]
    protected function headJournal(Builder $query): void
    {
        $query->where('head', JournalHead::Journal->value);
    }

    #[Scope]
    protected function typeCustomer(Builder $query): void
    {
        $query->where('type', AccountType::Customer->value);
    }

    #[Scope]
    protected function salesHead(Builder $query): Builder
    {
        return $query->where('head', JournalHead::Sales->value);
    }

    #[Scope]
    protected function typeSupplier(Builder $query): Builder
    {
        return $query->where('type', AccountType::Supplier->value);
    }

    #[Scope]
    protected function typePayables(Builder $query): Builder
    {
        return $query->where('type', AccountType::Payable->value);
    }

    #[Scope]
    protected function typeOtherReceivables(Builder $query): Builder
    {
        return $query->where('type', AccountType::OtherReceivable->value);
    }

    #[Scope]
    protected function cashAccount(Builder $query): Builder
    {
        $cashAccountId = resolve(AccountService::class)->getCashAccount()->id;

        return $query->where('account_id', $cashAccountId);
    }

    protected function getDetailLinkAttribute(): string
    {
        $resource_id = $this->resource_id;
        info($this->resource_type);

        return match ($this->resource_type) {

            Order::morphClass() => route('sales.orders.show', $resource_id),
            SalesReturn::morphClass() => route('sales.returns.show', $resource_id),
            PurchaseReturn::morphClass() => route('purchases.por.show', $resource_id),
            Purchase::morphClass() => route('purchases.pos.show', $resource_id),
            default => route('accounts.journals.show', $this->id),
        };
    }

    #[Scope]
    protected function cashBank(Builder $query): Builder
    {
        return $query->where(function (Builder $query) {
            $query->where('type', AccountType::Bank->value)
                ->orWhere('name', '=', AccountType::CashAccount->value);
        });
    }

    #[Scope]
    protected function postedBefore(Builder $query, string $date): Builder
    {
        return $query->where('posted_at', '<', $date);
    }

    #[Scope]
    protected function postedOnBefore(Builder $query, string $date): Builder
    {
        return $query->where('posted_at', '<=', $date);
    }

    #[Scope]
    protected function postedAfter(Builder $query, string $date): Builder
    {
        return $query->where('posted_at', '>', $date);
    }

    #[Scope]
    protected function postedOnAfter(Builder $query, string $date): Builder
    {
        return $query->where('posted_at', '>=', $date);
    }

    #[Scope]
    protected function postedBetween(Builder $query, string $start_date, string $end_date): Builder
    {
        return $query->where(function (Builder $query) use ($start_date, $end_date) {
            $query->whereBetween('posted_at', [$start_date, $end_date]);
        });
    }

    #[Scope]
    protected function typeAdvances(Builder $query): Builder
    {
        return $query->where('type', AccountType::Advances->value);
    }

    #[Scope]
    protected function typeDrawings(Builder $query): Builder
    {
        return $query->where('type', AccountType::Drawings->value);
    }

    #[Scope]
    protected function typeCharity(Builder $query): Builder
    {
        return $query->where('type', AccountType::Charity->value);
    }

    #[Scope]
    protected function cashAccountName(Builder $query): Builder
    {
        return $query->where('name', AccountType::CashAccount->value);
    }

    #[Scope]
    protected function typeExpense(Builder $query): Builder
    {
        return $query->where('type', AccountType::Expenses->value);
    }

    #[Scope]
    protected function typeBank(Builder $query): Builder
    {
        return $query->where('type', AccountType::Bank->value);
    }

    #[Scope]
    protected function typeLiability(Builder $query): Builder
    {
        return $query->where('type', AccountType::Liability->value);
    }

    #[Scope]
    protected function typeReceivable(Builder $query): Builder
    {
        return $query->whereIn('type', AccountType::receivableAccounts());
    }

    #[Scope]
    protected function journalOrSaleHead(Builder $query): Builder
    {
        return $query->whereIn('head', [JournalHead::Journal, JournalHead::Sales]);
    }

    /**
     * Limit to the given voucher heads; an empty list keeps every head.
     *
     * @param  list<string>  $heads
     */
    #[Scope]
    protected function headIn(Builder $query, array $heads): Builder
    {
        return $query->when($heads !== [], fn (Builder $query) => $query->whereIn('head', $heads));
    }

    /**
     * Match vouchers whose detail contains the keyword; a blank keyword keeps every row.
     */
    #[Scope]
    protected function detailContains(Builder $query, string $keyword): Builder
    {
        return $query->when($keyword !== '', fn (Builder $query) => $query->whereLike('detail', '%'.$keyword.'%'));
    }
}
