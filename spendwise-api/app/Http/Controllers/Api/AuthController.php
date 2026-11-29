<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        $defaultBudgets = [
            ['workspace' => 'personal', 'category' => 'Food & Groceries', 'monthly_limit' => 10000],
            ['workspace' => 'personal', 'category' => 'Rent & Bills', 'monthly_limit' => 25000],
            ['workspace' => 'personal', 'category' => 'Shopping & Leisure', 'monthly_limit' => 8000],
            ['workspace' => 'business', 'category' => 'Software & Cloud', 'monthly_limit' => 10000],
            ['workspace' => 'business', 'category' => 'Office & Utilities', 'monthly_limit' => 8000],
            ['workspace' => 'business', 'category' => 'Travel & Meals', 'monthly_limit' => 12000],
        ];

        foreach ($defaultBudgets as $b) {
            $user->budgets()->create($b);
        }

        $token = $user->createToken('spendwise-react-client')->plainTextToken;

        return response()->json([
            'message' => 'Account created successfully.',
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('spendwise-react-client')->plainTextToken;

        return response()->json([
            'message' => 'Logged in successfully.',
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function user(Request $request)
    {
        return response()->json($request->user());
    }

    public function me(Request $request)
    {
        return response()->json(['user' => $request->user()]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }
}
