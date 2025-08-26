<?php

namespace App\Repository;

use App\Models\Customer;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class CustomerRepository {
	public function getAll($start, $limit) {
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.own-data') || $user->hasPermissionTo('directory.customer.own-data')) {
			return Customer::offset($start)
				->limit($limit)
				->where('created_by', Auth::user()->id)
				->orderBy('created_at', 'desc')
				->get();
		}
		return Customer::offset($start)->limit($limit)->orderBy('created_at', 'desc')->get();
	}

	public function store($data) {
		return Customer::create($data);
	}

	public function find($id) {
		return Customer::find($id);
	}

	public function getAllCustomer() {
		return Customer::all();
	}

	public function findAndUpdateCustomer($data, $customer) {
		return $customer->update($data);
	}

	public function archiveRecord($ids) {
		return Customer::whereIn('id', $ids)->delete();
	}

	public function batchInsert($formattedData) {
		return DB::table((new Customer())->getTable())->insert($formattedData);
	}

	public function getAllCustomerCount() {
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.own-data') || $user->hasPermissionTo('directory.customer.own-data')) {
			return Customer::where('created_by', $user->id)->count();
		}
		return Customer::count();
	}
}
