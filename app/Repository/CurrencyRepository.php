<?php

namespace App\Repository;

use App\Models\Currency;

class CurrencyRepository {
	public function getAllCurrencies() {
		return Currency::all();
	}
}
