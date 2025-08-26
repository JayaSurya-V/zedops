import { useState } from 'react';
import * as XLSX from 'xlsx';

interface Activity {
	activity_id: string;
	activity_name: string;
	original_duration: string;
	bl1_start: string;
	bl1_finish: string;
}

export default function ExcelUploader() {
	const [jsonOutput, setJsonOutput] = useState<Activity[]>([]);

	function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = (e: ProgressEvent<FileReader>) => {
			if (!e.target?.result) return;
			const data = new Uint8Array(e.target.result as ArrayBuffer);
			const workbook = XLSX.read(data, { type: 'array' });
			const sheetName = workbook.SheetNames[0];
			const worksheet = workbook.Sheets[sheetName];
			const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

			setJsonOutput(excelToJson(rawData));
		};
		reader.readAsArrayBuffer(file);
	}

	function excelToJson(data: any[]): Activity[] {
		return data.map(row => ({
			activity_id: row['Activity ID'],
			activity_name: row['Activity Name'],
			original_duration: String(row['Original Duration']),
			bl1_start: row['BL1 Start'] ? String(row['BL1 Start']) : '',
			bl1_finish: row['BL1 Finish'] ? String(row['BL1 Finish']) : '',
		}));
	}

	return (
		<div>
			<input type='file' accept='.xlsx, .xls' onChange={handleFileUpload} />
			<pre>{JSON.stringify(jsonOutput, null, 2)}</pre>
		</div>
	);
}
