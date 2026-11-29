<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Expense extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'reference_code',
        'title',
        'workspace',
        'type',
        'category',
        'amount',
        'entry_date',
        'payment_method',
        'tax_deductible',
        'note',
    ];

    protected $casts = [
        'amount' => 'float',
        'entry_date' => 'date:Y-m-d',
        'tax_deductible' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
