<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ExpenseController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->user()->expenses();

        if ($request->filled('workspace') && in_array($request->workspace, ['personal', 'business'])) {
            $query->where('workspace', $request->workspace);
        }

        if ($request->filled('type') && in_array($request->type, ['income', 'expense'])) {
            $query->where('type', $request->type);
        }

        if ($request->filled('search')) {
            $term = '%' . $request->search . '%';
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', $term)
                  ->orWhere('category', 'like', $term)
                  ->orWhere('note', 'like', $term)
                  ->orWhere('reference_code', 'like', $term);
            });
        }

        $expenses = $query->orderByDesc('entry_date')->orderByDesc('id')->get();

        return response()->json([
            'count' => $expenses->count(),
            'data' => $expenses,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:150',
            'workspace' => 'required|in:personal,business',
            'type' => 'required|in:income,expense',
            'category' => 'required|string|max:80',
            'amount' => 'required|numeric|min:0.01',
            'entry_date' => 'required|date',
            'payment_method' => 'nullable|string|max:50',
            'tax_deductible' => 'nullable|boolean',
            'note' => 'nullable|string|max:500',
        ]);

        $isBusinessExpense = $validated['workspace'] === 'business' && $validated['type'] === 'expense';

        $expense = $request->user()->expenses()->create([
            'reference_code' => 'EXP-' . strtoupper(Str::random(5)),
            'title' => $validated['title'],
            'workspace' => $validated['workspace'],
            'type' => $validated['type'],
            'category' => $validated['category'],
            'amount' => $validated['amount'],
            'entry_date' => $validated['entry_date'],
            'payment_method' => $validated['payment_method'] ?? 'UPI',
            'tax_deductible' => $isBusinessExpense ? (bool) ($validated['tax_deductible'] ?? false) : false,
            'note' => $validated['note'] ?? null,
        ]);

        return response()->json([
            'message' => 'Entry saved successfully.',
            'data' => $expense,
        ], 201);
    }

    public function destroy(Request $request, int $id)
    {
        $expense = $request->user()->expenses()->findOrFail($id);
        $expense->delete();

        return response()->json([
            'message' => 'Entry deleted successfully.',
        ]);
    }
}
