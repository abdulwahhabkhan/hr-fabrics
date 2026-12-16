<?php

namespace App\Http\Requests\Accounts;

use App\Enums\JournalHead;
use App\Models\Accounts\Account;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Filters for the account transactions page. Every filter is optional: without an account the page only asks for one,
 * and the date range falls back to the current month.
 */
class AccountTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'account' => ['nullable', 'integer', Rule::exists(Account::class, 'id')],
            'start_date' => ['nullable', 'date_format:Y-m-d'],
            'end_date' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:start_date'],
            'types' => ['nullable', 'array'],
            'types.*' => [Rule::enum(JournalHead::class)],
            'keyword' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function accountId(): ?int
    {
        return $this->filled('account') ? $this->integer('account') : null;
    }

    public function startDate(): CarbonImmutable
    {
        return $this->filled('start_date')
            ? CarbonImmutable::createFromFormat('!Y-m-d', $this->string('start_date')->toString())
            : CarbonImmutable::today()->startOfMonth();
    }

    public function endDate(): CarbonImmutable
    {
        return $this->filled('end_date')
            ? CarbonImmutable::createFromFormat('!Y-m-d', $this->string('end_date')->toString())
            : CarbonImmutable::today();
    }

    /**
     * @return list<string>
     */
    public function types(): array
    {
        return array_values(array_filter((array) $this->input('types', [])));
    }

    public function keyword(): string
    {
        return $this->string('keyword')->trim()->toString();
    }
}
