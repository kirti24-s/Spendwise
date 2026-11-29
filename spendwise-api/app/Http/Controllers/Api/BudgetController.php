<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $workspace = $request->query('workspace', 'all');

        $query = $user->budgets();
        if (in_array($workspace, ['personal', 'business'])) {
            $query->where('workspace', $workspace);
        }

        $budgets = $query->get()->map(function ($budget) use ($user) {
            $spent = (float) $user->expenses()
                ->where('workspace', $budget->workspace)
                ->where('type', 'expense')
                ->where('category', $budget->category)
                ->sum('amount');

            $limit = (float) $budget->monthly_limit;
            $percentage = $limit > 0 ? min(100, round(($spent / $limit) * 100)) : 0;

            return [
                'id' => $budget->id,
                'workspace' => $budget->workspace,
                'category' => $budget->category,
                'limit' => $limit,
                'monthly_limit' => $limit,
                'spent' => $spent,
                'remaining' => $limit - $spent,
                'percentage' => $percentage,
                'is_over_budget' => $spent > $limit,
            ];
        });

        return response()->json([
            'data' => $budgets,
        ]);
    }

    public function update(Request $request, int $id)
    {
        $validated = $request->validate([
            'monthly_limit' => 'required|numeric|min:0',
        ]);

        $budget = $request->user()->budgets()->findOrFail($id);
        $budget->update([
            'monthly_limit' => $validated['monthly_limit'],
        ]);

        return response()->json([
            'message' => 'Monthly budget limit updated.',
            'data' => $budget,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'workspace' => 'required|in:personal,business',
            'category' => 'required|string|max:80',
            'monthly_limit' => 'required|numeric|min:0',
        ]);

        $budget = $request->user()->budgets()->updateOrCreate(
            ['workspace' => $validated['workspace'], 'category' => $validated['category']],
            ['monthly_limit' => $validated['monthly_limit']]
        );

        return response()->json([
            'message' => 'Budget saved.',
            'data' => $budget,
        ], 201);
    }

    public function destroy(Request $request, int $id)
    {
        $request->user()->budgets()->findOrFail($id)->delete();

        return response()->json(['message' => 'Budget deleted.']);
    }
}
