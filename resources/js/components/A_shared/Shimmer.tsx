import { TableCell, TableRow } from "@/components/ui/table";

export const ShimmerRows = ({ columnCount = 7 }: { columnCount?: number }) => {
  const rowCount = 3;

  return (
    <>
      {Array.from({ length: rowCount }).map((_, rowIndex) => (
        <TableRow key={rowIndex}>
          {Array.from({ length: columnCount }).map((_, colIndex) => (
            <TableCell key={colIndex} className="pl-8">
              <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
};
export const ShimmerCards = ({ count = 5 }: { count?: number }) => {
	return (
		<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
			{Array.from({ length: count }).map((_, index) => (
				<div
					key={index}
					className="h-[110px] rounded-md border bg-white p-4 shadow-sm"
				>
					<div className="flex h-full animate-pulse items-start justify-between">
						<div className="flex flex-col gap-3">
							<div className="h-4 w-20 rounded bg-gray-200" />
							<div className="h-5 w-20 rounded bg-gray-200" />
						</div>

					</div>
				</div>
			))}
		</div>
	);
};



