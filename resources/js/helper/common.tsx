export const getTotalWorkingHours = (checkIn: string) => {
	if (!checkIn) return '0h 0m'; // Handle missing check-in time

	const today = new Date();
	const parts = checkIn.split(' ');

	// Ensure valid format
	if (parts.length < 2) return '0h 0m';

	const [time, period] = parts;
	const [hours, minutes] = time.split(':').map(Number);

	if (isNaN(hours) || isNaN(minutes)) return '0h 0m'; // Handle invalid time format

	// Convert to 24-hour format
	let hour = hours;
	if (period === 'PM' && hour !== 12) hour += 12;
	if (period === 'AM' && hour === 12) hour = 0;

	// Set check-in time to today's date
	const checkInTime = new Date();
	checkInTime.setHours(hour, minutes, 0);

	// Calculate time difference
	let diffInMs = today.getTime() - checkInTime.getTime();
	if (diffInMs < 0) return '0h 0m'; // Prevent negative values

	const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
	const diffInMinutes = Math.floor((diffInMs % (1000 * 60 * 60)) / (1000 * 60));

	return `${diffInHours}h ${diffInMinutes}m`;
};

export const calculateElapsedTime = (
	checkInTime: string,
	checkOutTime: string,
	pausedDuration: string,
	currentTime: string
) => {
	const checkIn = new Date(checkInTime);
	const checkOut = checkOutTime ? new Date(checkOutTime) : new Date(currentTime);
	let elapsedSeconds = (checkOut.getTime() - checkIn.getTime()) / 1000;
	let actualSecondsWorked = elapsedSeconds - Number(pausedDuration);

	return (actualSecondsWorked / 3600).toFixed(2); // Convert to hours
};
