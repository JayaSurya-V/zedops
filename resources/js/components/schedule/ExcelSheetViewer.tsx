import React, { useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, FileSpreadsheet } from "lucide-react";

type AOA = string[][];
type ViewMode = "table" | "json" | "split";
type JsonType = "raw" | "mapped";

export default function ExcelSheetViewer() {
	const [fileName, setFileName] = useState("");
	const [sheetName, setSheetName] = useState("");
	const [dataAOA, setDataAOA] = useState<AOA>([]);
	const [error, setError] = useState("");
	const [view, setView] = useState<ViewMode>("table");
	const [jsonType, setJsonType] = useState<JsonType>("raw");
	const [useFirstRowAsHeader, setUseFirstRowAsHeader] = useState<boolean>(true);

	const fileInputRef = useRef<HTMLInputElement | null>(null);

	const hasData = dataAOA.length > 0;

	const dataRowCount = useMemo(() => {
		if (!hasData) return 0;
		return useFirstRowAsHeader ? Math.max(0, dataAOA.length - 1) : dataAOA.length;
	}, [hasData, dataAOA, useFirstRowAsHeader]);

	const columns = useMemo(() => {
		if (!hasData) return 0;
		return Math.max(0, ...dataAOA.map((row) => row.length));
	}, [hasData, dataAOA]);

	function reset() {
		setSheetName("");
		setDataAOA([]);
		setError("");
		setView("table");
	}

	async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
		const f = e.target.files?.[0];
		if (!f) return;
		setFileName(f.name);
		reset();

		try {
			const buf = await f.arrayBuffer();
			const wb = XLSX.read(buf, { type: "array" });
			const first = wb.SheetNames[0];
			const ws = wb.Sheets[first];
			const aoa = XLSX.utils.sheet_to_json<string[]>(ws, {
				header: 1,
				raw: false,
				defval: "",
				blankrows: true,
			}) as AOA;

			setSheetName(first);
			setDataAOA(aoa);
			setError("");
		} catch (err: any) {
			console.error(err);
			setError(err?.message || "Failed to read Excel file.");
		}
	}

	const headerRow = useMemo<string[]>(() => {
		if (!hasData) return [];
		if (useFirstRowAsHeader) return dataAOA[0] || [];
		return Array.from({ length: columns }, (_, i) => columnLetters(i));
	}, [hasData, dataAOA, columns, useFirstRowAsHeader]);

	const bodyRows = useMemo<AOA>(() => {
		if (!hasData) return [];
		return useFirstRowAsHeader ? (dataAOA.slice(1) as AOA) : dataAOA;
	}, [hasData, dataAOA, useFirstRowAsHeader]);

	return (
		<div className="mx-auto">
			<Card className="border-muted/40">
				<CardHeader className="pb-3">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<Input
								ref={fileInputRef}
								type="file"
								accept=".xlsx,.xls"
								onChange={onFileChange}
								className="hidden"
							/>
							<Button
								variant="default"
								onClick={() => fileInputRef.current?.click()}
								className="gap-2"
							>
								<Upload className="h-4 w-4" /> Choose Excel
							</Button>
						</div>
					</div>
				</CardHeader>

				<Separator />

				<CardContent className="pt-6 space-y-4">
					{/* Toolbar */}
					<div className="flex flex-col gap-4 md:flex-row md:items-center">
						<div className="flex items-center gap-3">
							<Checkbox
								id="use-header"
								checked={useFirstRowAsHeader}
								onCheckedChange={(v) => setUseFirstRowAsHeader(Boolean(v))}
							/>
							<Label htmlFor="use-header" className="text-sm">Use first row as header</Label>
						</div>

						<div className="md:ml-auto" />

						<Tabs value={view} onValueChange={(v) => setView(v as ViewMode)} className="w-full md:w-auto">
							<TabsList className="grid w-full grid-cols-3 md:w-auto">
								<TabsTrigger value="table">Table View</TabsTrigger>
								<TabsTrigger value="json">Raw JSON View</TabsTrigger>
								<TabsTrigger value="split">Split View</TabsTrigger>
							</TabsList>
						</Tabs>

						{(view === "json" || view === "split") && (
							<div className="w-full md:w-60">
								<Label className="sr-only">JSON format</Label>
								<Select value={jsonType} onValueChange={(v) => setJsonType(v as JsonType)}>
									<SelectTrigger>
										<SelectValue placeholder="JSON format" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="raw">Raw AOA JSON</SelectItem>
										<SelectItem value="mapped">Mapped JSON (Activity Fields)</SelectItem>
									</SelectContent>
								</Select>
							</div>
						)}
					</div>

					{(fileName || sheetName) && (
						<div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
							{fileName && (
								<span>File: <span className="font-medium text-foreground">{fileName}</span></span>
							)}
							{sheetName && <span>• Sheet: <span className="font-medium text-foreground">{sheetName}</span></span>}
							{hasData && <span>• Columns: <span className="font-medium text-foreground">{columns}</span></span>}
							{hasData && <span>• Rows shown: <span className="font-medium text-foreground">{dataRowCount}</span></span>}
						</div>
					)}

					{error && (
						<Alert variant="destructive">
							<AlertDescription>{error}</AlertDescription>
						</Alert>
					)}

					{!hasData ? (
						<div className="text-sm text-muted-foreground border border-dashed rounded-xl p-8 text-center">
							No data yet. Upload an Excel file.
						</div>
					) : (
						<>
							{view === "table" && (
								<Card className="border-muted/30">
									<CardContent className="p-0">
										<ScrollArea className="h-[60vh] w-full rounded-xl">
											<TableAOA headerRow={headerRow} bodyRows={bodyRows} columns={columns} />
										</ScrollArea>
									</CardContent>
								</Card>
							)}

							{view === "json" && (
								<Card className="border-muted/30">
									<CardContent className="p-0">
										<ScrollArea className="h-[60vh] w-full rounded-xl">
											<pre className="p-4 text-xs leading-relaxed">
												{jsonType === "raw"
													? JSON.stringify(dataAOA, null, 4)
													: JSON.stringify(buildMappedJSON(dataAOA, useFirstRowAsHeader), null, 4)}
										  	</pre>
										</ScrollArea>
									</CardContent>
								</Card>
							)}

							{view === "split" && (
								<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
									<Card className="border-muted/30">
										<CardHeader className="pb-2">
											<CardTitle className="text-base">Table</CardTitle>
										</CardHeader>
										<CardContent className="p-0">
											<ScrollArea className="h-[60vh] w-full rounded-xl">
												<TableAOA headerRow={headerRow} bodyRows={bodyRows} columns={columns} />
											</ScrollArea>
										</CardContent>
									</Card>

									<Card className="border-muted/30">
										<CardHeader className="pb-2">
											<CardTitle className="text-base">JSON</CardTitle>
										</CardHeader>
										<CardContent className="p-0">
											<ScrollArea className="h-[60vh] w-full rounded-xl">
												<pre className="p-4 text-xs leading-relaxed">
													{jsonType === "raw"
														? JSON.stringify(dataAOA, null, 4)
														: JSON.stringify(buildMappedJSON(dataAOA, useFirstRowAsHeader), null, 4)}
												</pre>
											</ScrollArea>
										</CardContent>
									</Card>
								</div>
							)}
						</>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

function TableAOA({
					  headerRow,
					  bodyRows,
					  columns,
				  }: {
	headerRow: string[];
	bodyRows: AOA;
	columns: number;
}) {
	return (
		<div className="min-w-max">
			<table className="w-full text-sm">
				<thead className="sticky top-0 z-10 bg-muted/50 backdrop-blur supports-[backdrop-filter]:bg-muted/60">
				<tr>
					{headerRow.map((h, i) => (
						<th key={i} className="px-3 py-2 text-left font-semibold border-b">
							<div className="truncate" title={String(h)}>{String(h)}</div>
						</th>
					))}
				</tr>
				</thead>
				<tbody>
				{bodyRows.map((row, rIdx) => (
					<tr key={rIdx} className={rIdx % 2 ? "bg-muted/10" : "bg-background"}>
						{Array.from({ length: columns }).map((_, cIdx) => {
							const cell = row[cIdx] ?? "";
							return (
								<td key={cIdx} className="px-3 py-2 border-b align-top" title={typeof cell === "string" ? cell : undefined}>
									{cell}
								</td>
							);
						})}
					</tr>
				))}
				</tbody>
			</table>
		</div>
	);
}

function columnLetters(indexZeroBased: number): string {
	let n = indexZeroBased + 1;
	let s = "";
	while (n > 0) {
		const m = (n - 1) % 26;
		s = String.fromCharCode(65 + m) + s;
		n = Math.floor((n - 1) / 26);
	}
	return s;
}

function buildMappedJSON(aoa: AOA, useFirstRowAsHeader: boolean) {
	if (!aoa.length) return [] as any[];

	if (useFirstRowAsHeader) {
		const headerRow = aoa[0].map((h) => (h == null ? "" : String(h)));
		const norm = (s: string) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
		const idxByAliases = (aliases: ReadonlyArray<string>) => {
			const targets = aliases.map(norm);
			for (let i = 0; i < headerRow.length; i++) {
				if (targets.includes(norm(headerRow[i]))) return i;
			}
			return -1;
		};

		const ALIASES = {
			activity_id: ["Activity ID", "ActivityID", "ID", "Act ID", "Activity_Id"],
			activity_name: ["Activity Name", "ActivityName", "Name", "Activity Description", "Task Name"],
			original_duration: ["Original Duration", "OriginalDuration", "Orig Duration", "Duration", "Baseline Duration", "BL1 Duration"],
			bl1_start: ["BL1 Start", "BL1Start", "Baseline Start", "BL Start", "Start", "Plan Start"],
			bl1_finish: ["BL1 Finish", "BL1Finish", "Baseline Finish", "BL Finish", "Finish", "End", "Plan Finish"],
			remark: ["Remark", "Remarks", "Comment", "Comments", "Notes", "Note"],
		} as const;

		const i = {
			activity_id: idxByAliases(ALIASES.activity_id),
			activity_name: idxByAliases(ALIASES.activity_name),
			original_duration: idxByAliases(ALIASES.original_duration),
			bl1_start: idxByAliases(ALIASES.bl1_start),
			bl1_finish: idxByAliases(ALIASES.bl1_finish),
			remark: idxByAliases(ALIASES.remark),
		};

		return aoa.slice(1).map((row) => ({
			activity_id: i.activity_id >= 0 ? row[i.activity_id] ?? "" : "",
			activity_name: i.activity_name >= 0 ? row[i.activity_name] ?? "" : "",
			original_duration: i.original_duration >= 0 ? row[i.original_duration] ?? "" : "",
			bl1_start: i.bl1_start >= 0 ? row[i.bl1_start] ?? "" : "",
			bl1_finish: i.bl1_finish >= 0 ? row[i.bl1_finish] ?? "" : "",
			remark: i.remark >= 0 ? row[i.remark] ?? "" : "",
		}));
	}

	return aoa.map((row) => ({
		activity_id: row[0] ?? "",
		activity_name: row[1] ?? "",
		original_duration: row[2] ?? "",
		bl1_start: row[3] ?? "",
		bl1_finish: row[4] ?? "",
		remark: row[5] ?? "",
	}));
}
