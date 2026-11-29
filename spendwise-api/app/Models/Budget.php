<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Budget extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'workspace',
        'category',
        'monthly_limit',
    ];

    protected $casts = [
        'monthly_limit' => 'float',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
