<?php

use App\Enums\JournalHead;
use App\Facades\Permission as PermissionFacade;
use App\Models\Accounts\Account;
use App\Models\Accounts\Journal;
use App\Models\Accounts\JournalDetail;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs($this->getAdmin());
    PermissionFacade::fake(['accounts.transactions' => true]);
    $this->travelTo('2026-12-16 10:00:00');
    $this->account = Account::factory()->create(['name' => 'Galaxy Corner']);
    $this->other = Account::factory()->create(['name' => 'Cash Account']);
});

/**
 * Post a two-line voucher: the given account debited (or credited) and the other account on the opposite side.
 */
function postVoucher(Account $account, Account $other, int $debit, int $credit, array $journal = []): Journal
{
    $voucher = Journal::factory()->create(array_merge(['head' => JournalHead::Journal, 'detail' => 'Payment'], $journal));
    JournalDetail::factory()->create(['journal_id' => $voucher->id, 'account_id' => $account->id, 'dr' => $debit, 'cr' => $credit]);
    JournalDetail::factory()->create(['journal_id' => $voucher->id, 'account_id' => $other->id, 'dr' => $credit, 'cr' => $debit]);

    return $voucher;
}

test('without an account it asks for one and defaults the range to the current month', function () {
    $response = $this->get(route('accounts.transactions'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Accounts/Transactions/TransactionIndex')
        ->where('account', null)
        ->has('transactions', 0)
        ->where('filters.start_date', '2026-12-01')
        ->where('filters.end_date', '2026-12-16')
    );
});

test('it lists the account vouchers in the range with totals', function () {
    $inRange = postVoucher($this->account, $this->other, 1000, 0, ['posted_at' => '2026-12-05']);
    postVoucher($this->account, $this->other, 0, 300, ['posted_at' => '2026-12-10']);
    postVoucher($this->account, $this->other, 5000, 0, ['posted_at' => '2026-11-30']);

    $response = $this->get(route('accounts.transactions', ['account' => $this->account->id]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->where('account.id', $this->account->id)
        ->has('transactions', 2)
        ->where('transactions.0.id', $inRange->id)
        ->where('transactions.0.reference_no', $inRange->reference_no)
        ->where('transactions.0.debit', 1000)
        ->where('totals.debit', 1000)
        ->where('totals.credit', 300)
    );
});

test('it filters by voucher type and keyword in the detail', function () {
    $match = postVoucher($this->account, $this->other, 100, 0, ['head' => JournalHead::Sales, 'detail' => 'Inv No: 2612460', 'posted_at' => '2026-12-02']);
    postVoucher($this->account, $this->other, 200, 0, ['head' => JournalHead::Journal, 'detail' => 'Inv No: 2612460', 'posted_at' => '2026-12-02']);
    postVoucher($this->account, $this->other, 300, 0, ['head' => JournalHead::Sales, 'detail' => 'Inv No: 999', 'posted_at' => '2026-12-02']);

    $response = $this->get(route('accounts.transactions', [
        'account' => $this->account->id,
        'types' => ['sales'],
        'keyword' => '2612460',
    ]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('transactions', 1)
        ->where('transactions.0.id', $match->id)
        ->where('totals.debit', 100)
    );
});

test('it uses the given date range', function () {
    postVoucher($this->account, $this->other, 700, 0, ['posted_at' => '2026-11-15']);

    $response = $this->get(route('accounts.transactions', [
        'account' => $this->account->id,
        'start_date' => '2026-11-01',
        'end_date' => '2026-11-30',
    ]));

    $response->assertInertia(fn (Assert $page) => $page
        ->has('transactions', 1)
        ->where('totals.debit', 700)
    );
});

test('it rejects an unknown voucher type and an end date before the start date', function () {
    $response = $this->get(route('accounts.transactions', [
        'account' => $this->account->id,
        'types' => ['unknown'],
        'start_date' => '2026-12-10',
        'end_date' => '2026-12-01',
    ]));

    $response->assertSessionHasErrors(['types.0', 'end_date']);
});

test('it is refused without the permission', function () {
    PermissionFacade::fake(['accounts.transactions' => false]);

    $this->get(route('accounts.transactions'))->assertForbidden();
});
