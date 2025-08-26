<?php

namespace App\Console\Commands;

use App\Models\Currency;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class UpdateCurrencyRates extends Command {
	/**
	 * The name and signature of the console command.
	 *
	 * @var string
	 */
	protected $signature = 'app:update-currency-rates';

	/**
	 * The console command description.
	 *
	 * @var string
	 */
	protected $description = 'Fetch and update daily currency exchange rates';

	/**
	 * Execute the console command.
	 */
	public function handle() {
		$response = Http::get('https://v6.exchangerate-api.com/v6/8a3f5881111a0298170e5847/latest/USD');

		if ($response->successful()) {
			$data = $response->json();
			$rates = $data['conversion_rates'];

			foreach ($rates as $code => $rate) {
				Currency::updateOrCreate(['code' => $code], ['exchange_rate' => $rate]);
			}

			$this->info('Currency exchange rates updated successfully.');
		} else {
			$this->error('Failed to fetch currency rates.');
		}
	}
}
