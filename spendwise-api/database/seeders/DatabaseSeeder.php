<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'aarav@spendwise.test'],
            [
                'name' => 'Aarav Mehta',
                'password' => Hash::make('password123'),
            ]
        );

        $budgets = [
            ['workspace' => 'personal', 'category' => 'Food & Groceries', 'monthly_limit' => 10000],
            ['workspace' => 'personal', 'category' => 'Rent & Bills', 'monthly_limit' => 25000],
            ['workspace' => 'personal', 'category' => 'Shopping & Leisure', 'monthly_limit' => 8000],
            ['workspace' => 'business', 'category' => 'Software & Cloud', 'monthly_limit' => 10000],
            ['workspace' => 'business', 'category' => 'Office & Utilities', 'monthly_limit' => 8000],
            ['workspace' => 'business', 'category' => 'Travel & Meals', 'monthly_limit' => 12000],
        ];

        foreach ($budgets as $b) {
            $user->budgets()->firstOrCreate(
                ['workspace' => $b['workspace'], 'category' => $b['category']],
                ['monthly_limit' => $b['monthly_limit']]
            );
        }

        $sampleEntries = [
            [
                'reference_code' => 'EXP-201',
                'title' => 'Monthly Salary',
                'workspace' => 'personal',
                'type' => 'income',
                'category' => 'Salary',
                'amount' => 65000,
                'entry_date' => '2026-11-25',
                'payment_method' => 'Bank Transfer',
                'tax_deductible' => false,
                'note' => 'November salary credited',
            ],
            [
                'reference_code' => 'EXP-202',
                'title' => 'Client Website Project',
                'workspace' => 'business',
                'type' => 'income',
                'category' => 'Client Invoice',
                'amount' => 42000,
                'entry_date' => '2026-11-24',
                'payment_method' => 'Bank Transfer',
                'tax_deductible' => false,
                'note' => 'Invoice #INV-108 paid',
            ],
            [
                'reference_code' => 'EXP-203',
                'title' => 'Cloud Hosting & Domain',
                'workspace' => 'business',
                'type' => 'expense',
                'category' => 'Software & Cloud',
                'amount' => 3200,
                'entry_date' => '2026-11-23',
                'payment_method' => 'Card',
                'tax_deductible' => true,
                'note' => 'AWS & domain renewal',
            ],
            [
                'reference_code' => 'EXP-204',
                'title' => 'Supermarket Groceries',
                'workspace' => 'personal',
                'type' => 'expense',
                'category' => 'Food & Groceries',
                'amount' => 2850,
                'entry_date' => '2026-11-22',
                'payment_method' => 'UPI',
                'tax_deductible' => false,
                'note' => 'Weekly household groceries',
            ],
            [
                'reference_code' => 'EXP-205',
                'title' => 'Office Internet & Wi-Fi',
                'workspace' => 'business',
                'type' => 'expense',
                'category' => 'Office & Utilities',
                'amount' => 1499,
                'entry_date' => '2026-11-20',
                'payment_method' => 'UPI',
                'tax_deductible' => true,
                'note' => 'Fiber broadband monthly bill',
            ],
            [
                'reference_code' => 'EXP-206',
                'title' => 'Apartment Rent',
                'workspace' => 'personal',
                'type' => 'expense',
                'category' => 'Rent & Bills',
                'amount' => 18000,
                'entry_date' => '2026-11-18',
                'payment_method' => 'Bank Transfer',
                'tax_deductible' => false,
                'note' => 'November house rent',
            ],
        ];

        foreach ($sampleEntries as $entry) {
            $user->expenses()->firstOrCreate(
                ['reference_code' => $entry['reference_code']],
                $entry
            );
        }
    }
}
