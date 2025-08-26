<?php

namespace App\Repository;

use App\Models\Unit;

class UnitRepository {
	public function getAllUnits() {
		return Unit::all();
	}

	public function storeUnit($data) {
		return Unit::create($data);
	}
	public function updateUnit($id, $data) {
		return Unit::find($id)->update($data);
	}
	public function deleteUnit($id) {
		return Unit::find($id)->delete();
	}
}
