<?php

namespace App\Repository;

use App\Models\DeliveredEquipments;
use App\Models\Equipments;
use App\Models\EquipmentNote;
use App\Models\UsedEquipments;

class EquipmentRepository
{
	public function getEquipments()
	{
		return Equipments::get();
	}

	public function getEquipmentById($id)
	{
		return Equipments::where('id', $id)->first();
	}

	public function deleteEquipment($id)
	{
		return Equipments::where('id', $id)->delete();
	}

	public function addEquipmentsNotes($data)
	{
		return EquipmentNote::create($data);
	}

	public function getDeliveredEquipments($logId, $projectId)
	{
		return DeliveredEquipments::where('daily_log_id', $logId)
			->where('project_id', $projectId)
			->with('equipments:id,name')
			->get();
	}

	public function getEquipmentNotes($logId, $projectId)
	{
		return EquipmentNote::where('daily_log_id', $logId)->where('project_id', $projectId)->first();
	}

	public function getUsedEquipments($logId, $projectId)
	{
		return UsedEquipments::where('daily_log_id', $logId)
			->where('project_id', $projectId)
			->with('Equipments:id,name')
			->get();
	}

	public function getUsedEquipmentsById($id)
	{
		return UsedEquipments::where('id', $id)->first();
	}

	public function storeUsedEquipment($data)
	{
		return UsedEquipments::create($data);
	}
	public function updateUsedEquipment($data)
	{
		$updateData = [];
		if (isset($data['operator_ids'])) {
			$updateData['operator_ids'] = $data['operator_ids'];
		}
		if (isset($data['hours'])) {
			$updateData['hours'] = $data['hours'];
		}
		return UsedEquipments::where('id', $data['id'])->update($updateData);
	}
	public function deleteUsedEquipment($id)
	{
		return UsedEquipments::where('id', $id)->delete();
	}
	public function storeEquipment($data)
	{
		return Equipments::create($data);
	}

	public function updateEquipment($id, $data)
	{
		return Equipments::where('id', $id)->update($data);
	}

	public function storeDeliveredEquipment($data)
	{
		return DeliveredEquipments::create($data);
	}
	public function getAllDeliveredEquipment($dailyLog)
	{
		return DeliveredEquipments::where('daily_log_id', $dailyLog)->with('equipment:id,name')->get();
	}
	public function updateDeliveredEquipment($id, $data)
	{
		return DeliveredEquipments::where('id', $id)->update($data);
	}
	public function deleteDeliveredEquipment($id)
	{
		return DeliveredEquipments::where('id', $id)->delete();
	}

	public function getEquipmentDeliveredById($id)
	{
		return DeliveredEquipments::where('id', $id)->first();
	}
}
