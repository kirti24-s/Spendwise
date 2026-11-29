<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ExpenseController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->user()->expenses()->orderByDesc('entry_date')->orderByDesc('id');

        if ($request->filled('workspace') && in_array($request->workspace, ['personal', 'business'])) {
            $query->where('workspace', $request->workspace);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'workspace' => 'required|in:personal,business',
            'type' => 'required|in:expense,income',
            'category' => 'required|string|max:100',
            'amount' => 'required|numeric|min:0.01',
            'entry_date' => 'required|date',
            'payment_method' => 'nullable|string|max:50',
            'tax_deductible' => 'nullable|boolean',
            'notes' => 'nullable|string|max:1000',
        ]);

        $referenceCode = 'EXP-' . strtoupper(Str::random(6));

        $expense = $request->user()->expenses()->create([
            'reference_code' => $referenceCode,
            'title' => $validated['title'],
            'workspace' => $validated['workspace'],
            'type' => $validated['type'],
            'category' => $validated['category'],
            'amount' => $validated['amount'],
            'entry_date' => $validated['entry_date'],
            'payment_method' => $validated['payment_method'] ?? 'UPI',
            'tax_deductible' => (bool) ($validated['tax_deductible'] ?? false),
            'notes' => $validated['notes'] ?? null,
        ]);

        return response()->json($expense, 201);
    }

    public function update(Request $request, Expense $expense)
    {
        if ($expense->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'workspace' => 'sometimes|required|in:personal,business',
            'type' => 'sometimes|required|in:expense,income',
            'category' => 'sometimes|required|string|max:100',
            'amount' => 'sometimes|required|numeric|min:0.01',
            'entry_date' => 'sometimes|required|date',
            'payment_method' => 'nullable|string|max:50',
            'tax_deductible' => 'nullable|boolean',
            'notes' => 'nullable|string|max:1000',
        ]);

        $expense->update($validated);

        return response()->json($expense);
    }

    public function destroy(Request $request, Expense $expense)
    {
        if ($expense->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $expense->delete();

        return response()->json(['message' => 'Deleted']);
    }
}
