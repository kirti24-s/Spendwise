<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->user()->budgets();

        if ($request->filled('workspace') && in_array($request->workspace, ['personal', 'business'])) {
            $query->where('workspace', $request->workspace);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'workspace' => 'required|in:personal,business',
            'category' => 'required|string|max:100',
            'monthly_limit' => 'required|numeric|min:1',
        ]);

        $budget = Budget::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'workspace' => $validated['workspace'],
                'category' => $validated['category'],
            ],
            [
                'monthly_limit' => $validated['monthly_limit'],
            ]
        );

        return response()->json($budget, 201);
    }

    public function destroy(Request $request, Budget $budget)
    {
        if ($budget->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $budget->delete();

        return response()->json(['message' => 'Budget deleted']);
    }
}
