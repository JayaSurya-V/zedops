
// Helper function to calculate level based on leading spaces
import { ProjectActivityInterface } from '@/interface/schedule.interface';

const calculateLevel = (activityId: string): number => {
	const leadingSpaces = activityId.match(/^(\s*)/)?.[1]?.length || 0;
	return Math.floor(leadingSpaces / 2);
};

// Helper function to calculate end date based on start date and duration
const calculateEndDate = (startDate: string, duration: string): string => {
	if (!startDate || !duration) return '';

	const start = parseDate(startDate);
	const durationDays = parseInt(duration);
	const end = new Date(start);
	end.setDate(end.getDate() + durationDays);

	return formatDateToString(end);
};

const parseDate = (dateStr: string): Date => {
	if (!dateStr) return new Date();

	const parts = dateStr.split('-');
	if (parts.length === 3) {
		const day = parseInt(parts[0]);
		const monthMap: { [key: string]: number } = {
			'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
			'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
		};
		const month = monthMap[parts[1]];
		const year = 2000 + parseInt(parts[2]);
		return new Date(year, month, day);
	}

	return new Date(dateStr);
};

const formatDateToString = (date: Date): string => {
	const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
		'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

	const day = date.getDate().toString().padStart(2, '0');
	const month = monthNames[date.getMonth()];
	const year = date.getFullYear().toString().slice(-2);

	return `${day}-${month}-${year}`;
};

// Helper function to determine status based on dates and progress
const determineStatus = (startDate: string, endDate: string, progress?: number): 'not-started' | 'in-progress' | 'completed' | 'delayed' => {
	if (!startDate) return 'not-started';

	const today = new Date();
	const start = parseDate(startDate);
	const end = endDate ? parseDate(endDate) : null;

	if (progress === 100) return 'completed';
	if (today < start) return 'not-started';
	if (end && today > end && (progress || 0) < 100) return 'delayed';
	if (today >= start) return 'in-progress';

	return 'not-started';
};

const rawData = [
	{
		"activity_id": "SUPPLY AND INSTALLATION OF NEW FIRE PROTECTION SYSTEM FOR EXISTING 132kV SUBSTATIONS",
		"activity_name": "",
		"original_duration": "585",
		"bl1_start": "29-Oct-24",
		"bl2_start": ""
	},
	{
		"activity_id": "  Milestones",
		"activity_name": "",
		"original_duration": "585",
		"bl1_start": "29-Oct-24",
		"bl2_start": ""
	},
	{
		"activity_id": "    A1000",
		"activity_name": "Project Start",
		"original_duration": "0",
		"bl1_start": "29-Oct-24",
		"bl2_start": ""
	},
	{
		"activity_id": "    A1020",
		"activity_name": "Project Finish",
		"original_duration": "0",
		"bl1_start": "",
		"bl2_start": ""
	},
	{
		"activity_id": "  Engineering",
		"activity_name": "",
		"original_duration": "157",
		"bl1_start": "29-Oct-24",
		"bl2_start": ""
	},
	{
		"activity_id": "    Site survey at Riyadh substations",
		"activity_name": "",
		"original_duration": "89",
		"bl1_start": "29-Oct-24",
		"bl2_start": ""
	},
	{
		"activity_id": "      A2970",
		"activity_name": "Preparation of the site survey",
		"original_duration": "30",
		"bl1_start": "29-Oct-24",
		"bl2_start": ""
	},
	{
		"activity_id": "      A2980",
		"activity_name": "Preparation of IDs",
		"original_duration": "21",
		"bl1_start": "3-Dec-24",
		"bl2_start": ""
	},
	{
		"activity_id": "      A2990",
		"activity_name": "Permission to access the substations",
		"original_duration": "14",
		"bl1_start": "28-Dec-24",
		"bl2_start": ""
	},
	{
		"activity_id": "      Site survey",
		"activity_name": "",
		"original_duration": "10",
		"bl1_start": "13-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1120",
		"activity_name": "Site survey at SS: 8025",
		"original_duration": "2",
		"bl1_start": "13-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1130",
		"activity_name": "Site survey at SS: 8032",
		"original_duration": "2",
		"bl1_start": "15-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1140",
		"activity_name": "Site survey at SS: 8042",
		"original_duration": "2",
		"bl1_start": "18-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1150",
		"activity_name": "Site survey at SS: 8071",
		"original_duration": "2",
		"bl1_start": "20-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1160",
		"activity_name": "Site survey at SS: 8088",
		"original_duration": "2",
		"bl1_start": "22-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Submission of Architectural drawings",
		"activity_name": "",
		"original_duration": "22",
		"bl1_start": "15-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1170",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8025",
		"original_duration": "14",
		"bl1_start": "15-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1180",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8032",
		"original_duration": "14",
		"bl1_start": "18-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1190",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8042",
		"original_duration": "14",
		"bl1_start": "20-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1200",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8071",
		"original_duration": "14",
		"bl1_start": "22-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1210",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8088",
		"original_duration": "14",
		"bl1_start": "25-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "    Site survey at Al Kharj substations",
		"activity_name": "",
		"original_duration": "22",
		"bl1_start": "10-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Site survey",
		"activity_name": "",
		"original_duration": "8",
		"bl1_start": "10-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1220",
		"activity_name": "Site survey at SS: 8704",
		"original_duration": "2",
		"bl1_start": "10-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1230",
		"activity_name": "Site survey at SS: 8706",
		"original_duration": "2",
		"bl1_start": "12-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1240",
		"activity_name": "Site survey at SS: 8707",
		"original_duration": "2",
		"bl1_start": "15-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1250",
		"activity_name": "Site survey at SS: 8708",
		"original_duration": "2",
		"bl1_start": "17-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Submission of Architectural drawings",
		"activity_name": "",
		"original_duration": "20",
		"bl1_start": "12-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1270",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8704",
		"original_duration": "14",
		"bl1_start": "12-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1280",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8706",
		"original_duration": "14",
		"bl1_start": "15-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1290",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8707",
		"original_duration": "14",
		"bl1_start": "17-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1300",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8708",
		"original_duration": "14",
		"bl1_start": "19-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "    Site survey at Al Aflaj substations",
		"activity_name": "",
		"original_duration": "18",
		"bl1_start": "19-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Site survey",
		"activity_name": "",
		"original_duration": "4",
		"bl1_start": "19-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1320",
		"activity_name": "Site survey at SS: 8761",
		"original_duration": "2",
		"bl1_start": "19-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1330",
		"activity_name": "Site survey at SS: 8763",
		"original_duration": "2",
		"bl1_start": "23-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Submission of Architectural drawings",
		"activity_name": "",
		"original_duration": "16",
		"bl1_start": "23-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1370",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8761",
		"original_duration": "14",
		"bl1_start": "23-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1380",
		"activity_name": "Preparation & Submission of architectural drawings and detailed report for SS: 8763",
		"original_duration": "14",
		"bl1_start": "25-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "    Technical submittal and Engineering design",
		"activity_name": "",
		"original_duration": "92",
		"bl1_start": "13-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Submission of Technical submittal",
		"activity_name": "",
		"original_duration": "14",
		"bl1_start": "13-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1010",
		"activity_name": "Submission of materials submittal to the Client",
		"original_duration": "14",
		"bl1_start": "13-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Approval of Technical submittal by the Client",
		"activity_name": "",
		"original_duration": "7",
		"bl1_start": "31-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1390",
		"activity_name": "Approval of materials submittal by the Client",
		"original_duration": "7",
		"bl1_start": "31-Jan-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Submission of Engineering design",
		"activity_name": "",
		"original_duration": "61",
		"bl1_start": "10-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        Submission of Engineering design for Riyadh substations",
		"activity_name": "",
		"original_duration": "34",
		"bl1_start": "10-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1400",
		"activity_name": "Submission of Engineering design for SS: 8025",
		"original_duration": "14",
		"bl1_start": "10-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1410",
		"activity_name": "Submission of Engineering design for SS: 8032",
		"original_duration": "14",
		"bl1_start": "16-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1420",
		"activity_name": "Submission of Engineering design for SS: 8042",
		"original_duration": "14",
		"bl1_start": "23-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1430",
		"activity_name": "Submission of Engineering design for SS: 8071",
		"original_duration": "14",
		"bl1_start": "1-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1440",
		"activity_name": "Submission of Engineering design for SS: 8088",
		"original_duration": "14",
		"bl1_start": "6-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        Submission of Engineering design for Al Kharj substations",
		"activity_name": "",
		"original_duration": "29",
		"bl1_start": "9-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1450",
		"activity_name": "Submission of Engineering design for SS: 8704",
		"original_duration": "14",
		"bl1_start": "9-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1460",
		"activity_name": "Submission of Engineering design for SS: 8706",
		"original_duration": "14",
		"bl1_start": "15-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1470",
		"activity_name": "Submission of Engineering design for SS: 8707",
		"original_duration": "14",
		"bl1_start": "20-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1480",
		"activity_name": "Submission of Engineering design for SS: 8708",
		"original_duration": "14",
		"bl1_start": "26-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        Submission of Engineering design for Al Aflaj substations",
		"activity_name": "",
		"original_duration": "19",
		"bl1_start": "6-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1490",
		"activity_name": "Submission of Engineering design for SS: 8761",
		"original_duration": "14",
		"bl1_start": "6-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1500",
		"activity_name": "Submission of Engineering design for SS: 8763",
		"original_duration": "14",
		"bl1_start": "12-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Approval of Engineering design by the Client",
		"activity_name": "",
		"original_duration": "54",
		"bl1_start": "27-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        Approval of Engineering design for Riyadh substations",
		"activity_name": "",
		"original_duration": "27",
		"bl1_start": "27-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1510",
		"activity_name": "Approval of Engineering design for SS: 8025",
		"original_duration": "7",
		"bl1_start": "27-Feb-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1520",
		"activity_name": "Approval of Engineering design for SS: 8032",
		"original_duration": "7",
		"bl1_start": "5-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1530",
		"activity_name": "Approval of Engineering design for SS: 8042",
		"original_duration": "7",
		"bl1_start": "11-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1540",
		"activity_name": "Approval of Engineering design for SS: 8071",
		"original_duration": "7",
		"bl1_start": "17-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1550",
		"activity_name": "Approval of Engineering design for SS: 8088",
		"original_duration": "7",
		"bl1_start": "23-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        Approval of Engineering design for Al Kharj substations",
		"activity_name": "",
		"original_duration": "22",
		"bl1_start": "25-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1560",
		"activity_name": "Approval of Engineering design for SS: 8704",
		"original_duration": "7",
		"bl1_start": "25-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1570",
		"activity_name": "Approval of Engineering design for SS: 8706",
		"original_duration": "7",
		"bl1_start": "5-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1580",
		"activity_name": "Approval of Engineering design for SS: 8707",
		"original_duration": "7",
		"bl1_start": "10-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1590",
		"activity_name": "Approval of Engineering design for SS: 8708",
		"original_duration": "7",
		"bl1_start": "16-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        Approval of Engineering design for Al Aflaj substations",
		"activity_name": "",
		"original_duration": "12",
		"bl1_start": "22-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1600",
		"activity_name": "Approval of Engineering design for SS: 8761",
		"original_duration": "7",
		"bl1_start": "22-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1610",
		"activity_name": "Approval of Engineering design for SS: 8763",
		"original_duration": "7",
		"bl1_start": "28-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "  Procurement",
		"activity_name": "",
		"original_duration": "70",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "    Fire Alarm bulk materials (Conduits, cables, fittings)",
		"activity_name": "",
		"original_duration": "14",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1620",
		"activity_name": "Delivery of Conduits, cables, boxes, connectors & adapters",
		"original_duration": "14",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "    Fire fighting bulk materials (Pipes, supports & fittings)",
		"activity_name": "",
		"original_duration": "14",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1630",
		"activity_name": "Delivery of Pipes, supports and fittings",
		"original_duration": "14",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "    Fire Alarm (Main materials)",
		"activity_name": "",
		"original_duration": "60",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1640",
		"activity_name": "Delivery of Fire alarm control panels and releasing panels",
		"original_duration": "30",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1650",
		"activity_name": "Delivery of Explosion proof devices",
		"original_duration": "60",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "    Fire Fighting (Main materials)",
		"activity_name": "",
		"original_duration": "70",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1660",
		"activity_name": "Delivery of FM200 system cylinders & accessories",
		"original_duration": "70",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1670",
		"activity_name": "Delivery of Nozzles",
		"original_duration": "60",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1680",
		"activity_name": "Delivery of Passive fire protection",
		"original_duration": "60",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1690",
		"activity_name": "Delivery of Fire extinguishers",
		"original_duration": "60",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "  Construction",
		"activity_name": "",
		"original_duration": "343",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "    Mobilization",
		"activity_name": "",
		"original_duration": "19",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1700",
		"activity_name": "Team building",
		"original_duration": "5",
		"bl1_start": "8-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1710",
		"activity_name": "Preparation of IDs",
		"original_duration": "14",
		"bl1_start": "13-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1720",
		"activity_name": "Issuing of work permit",
		"original_duration": "5",
		"bl1_start": "24-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      A1730",
		"activity_name": "Preparation of gate passes",
		"original_duration": "5",
		"bl1_start": "24-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "    Riyadh Substations",
		"activity_name": "",
		"original_duration": "180",
		"bl1_start": "30-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "      Substation 8025",
		"activity_name": "",
		"original_duration": "60",
		"bl1_start": "30-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1740",
		"activity_name": "Request to open the substation and mobilization of resources",
		"original_duration": "5",
		"bl1_start": "30-Mar-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1750",
		"activity_name": "Conduiting, Cabling and Continuity testing",
		"original_duration": "24",
		"bl1_start": "9-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1760",
		"activity_name": "FM200 System piping network installation and Pneumatic pressure testing",
		"original_duration": "24",
		"bl1_start": "9-Apr-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1770",
		"activity_name": "Panels, modules & devices installation, interfacing & programming",
		"original_duration": "10",
		"bl1_start": "21-May-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1780",
		"activity_name": "Fire Extingushers installation & Passive Fire protection - Sealant and Rated coating",
		"original_duration": "10",
		"bl1_start": "21-May-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1790",
		"activity_name": "Cylinders & accessories installation",
		"original_duration": "5",
		"bl1_start": "2-Jun-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1800",
		"activity_name": "Room integrity testing",
		"original_duration": "2",
		"bl1_start": "11-Jun-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        A1830",
		"activity_name": "Internal testing & commissioning",
		"original_duration": "2",
		"bl1_start": "14-Jun-25",
		"bl2_start": ""
	},
	{
		"activity_id": "        Transformers shutdown",
		"activity_name": "",
		"original_duration": "17",
		"bl1_start": "7-May-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1810",
		"activity_name": "Request to issue work permit / open the substation",
		"original_duration": "5",
		"bl1_start": "7-May-25",
		"bl2_start": ""
	},
	{
		"activity_id": "          A1820",
		"activity_name": "Transformers shutdown - Installation of Fire Alarm system",
		"original_duration": "12",
		"bl1_start": "13-May-25",
		"bl2_start": ""
	}
];

// Process the raw data to add calculated fields
export const projectData: ProjectActivityInterface[] = rawData.map((item, index) => {
	const level = calculateLevel(item.activity_id);
	const trimmedId = item.activity_id.trim();
	const endDate = calculateEndDate(item.bl1_start, item.original_duration);

	// Find parent based on hierarchy
	let parent_id: string | undefined;
	for (let i = index - 1; i >= 0; i--) {
		const prevLevel = calculateLevel(rawData[i].activity_id);
		if (prevLevel < level) {
			parent_id = rawData[i].activity_id.trim();
			break;
		}
	}

	// Calculate progress based on current date and activity dates
	let progress = 0;
	if (item.bl1_start && endDate) {
		const today = new Date();
		const start = parseDate(item.bl1_start);
		const end = parseDate(endDate);

		if (today >= end) {
			progress = 100;
		} else if (today >= start) {
			const totalDuration = end.getTime() - start.getTime();
			const elapsed = today.getTime() - start.getTime();
			progress = Math.min(Math.max(Math.round((elapsed / totalDuration) * 100), 0), 100);
		}
	}

	return {
		...item,
		activity_id: trimmedId,
		level,
		parent_id,
		end_date: endDate,
		progress,
		status: determineStatus(item.bl1_start, endDate, progress),
		resources: level > 2 ? ['Engineering Team', 'Field Crew'] : undefined,
		dependencies: index > 0 ? [rawData[index - 1].activity_id.trim()] : undefined
	};
});
