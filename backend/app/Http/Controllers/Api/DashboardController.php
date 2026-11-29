<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $workspace = $request->query('workspace', 'all');

        $baseQuery = $user->expenses();
        if (in_array($workspace, ['personal', 'business'])) {
            $baseQuery->where('workspace', $workspace);
        }

        $records = $baseQuery->orderByDesc('entry_date')->orderByDesc('id')->get();

        $totalIncome = (float) $records->where('type', 'income')->sum('amount');
        $totalExpense = (float) $records->where('type', 'expense')->sum('amount');
        $netBalance = $totalIncome - $totalExpense;

        $allExpenses = $user->expenses()->where('type', 'expense')->get();
        $personalSpending = (float) $allExpenses->where('workspace', 'personal')->sum('amount');
        $businessSpending = (float) $allExpenses->where('workspace', 'business')->sum('amount');
        $taxDeductibleTotal = (float) $allExpenses
            ->where('workspace', 'business')
            ->where('tax_deductible', true)
            ->sum('amount');

        $categoryBreakdown = $records
            ->where('type', 'expense')
            ->groupBy('category')
            ->map(function ($items, $category) use ($totalExpense) {
                $amount = (float) $items->sum('amount');
                return [
                    'category' => $category,
                    'amount' => $amount,
                    'percentage' => $totalExpense > 0 ? round(($amount / $totalExpense) * 100) : 0,
                ];
            })
            ->sortByDesc('amount')
            ->values();

        return response()->json([
            'workspace' => $workspace,
            'summary' => [
                'total_income' => $totalIncome,
                'total_expense' => $totalExpense,
                'net_balance' => $netBalance,
                'personal_spending' => $personalSpending,
                'business_spending' => $businessSpending,
                'tax_deductible_business' => $taxDeductibleTotal,
            ],
            'category_breakdown' => $categoryBreakdown,
            'recent_entries' => $records->take(5)->values(),
        ]);
    }
}
