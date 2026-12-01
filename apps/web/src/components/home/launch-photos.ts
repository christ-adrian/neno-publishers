import launchAuthor from "../../assets/hero/launch-author.jpg";
import launchGroup from "../../assets/hero/launch-group.jpg";
import launchKeynote from "../../assets/hero/launch-keynote.jpg";
import launchReading from "../../assets/hero/launch-reading.jpg";
import launchSpeaker from "../../assets/hero/launch-speaker.jpg";
import myMoneyMattersReading from "../../assets/hero/my-money-matters-reading.jpg";
import parentingShiftAuthors from "../../assets/hero/parenting-shift-authors.jpg";
import parentingShiftShowcase from "../../assets/hero/parenting-shift-showcase.jpg";
import parentingShiftUnveil from "../../assets/hero/parenting-shift-unveil.jpg";
import praiseDeservingKeynote from "../../assets/hero/praise-deserving-keynote.jpg";
import sharingWordOutdoorLaunch from "../../assets/hero/sharing-word-outdoor-launch.jpg";

interface RemoteLaunchPhoto {
	height: number;
	url: string;
	width: number;
}

interface LaunchPhoto {
	alt: string;
	focal: string;
	src: ImageMetadata | RemoteLaunchPhoto;
}

const albumImageBase = "https://lh3.googleusercontent.com/pw/";

export const launchPhotos: LaunchPhoto[] = [
	{
		alt: "Guests posing together at a book launch",
		focal: "48% 35%",
		src: launchGroup,
	},
	{
		alt: "A panelist speaking into a microphone at the My Money Matters launch",
		focal: "center 30%",
		src: {
			height: 1600,
			url: `${albumImageBase}AP1GczOQfZ3oSs1F1hHQKmW0un24PvWJyglbFSH7ltCFgbK5fXDke2-_UFxladVEcpyCCpL44GZtD0BNbPCBmSkDFeSjDpf0NkZ_u7PnvF0LpmShKXR8v5U`,
			width: 1016,
		},
	},
	{
		alt: "Three guests posing with a copy of The Parenting Shift",
		focal: "42% 24%",
		src: parentingShiftShowcase,
	},
	{
		alt: "Guests raising their hands during the My Money Matters launch",
		focal: "58% center",
		src: {
			height: 900,
			url: `${albumImageBase}AP1GczNNc_7W2B0bJoY-ZXiD_sngvuDR9AOBPxg6UQaKDjCqLefrjgtFViTsroAyQrC0JDDu5SVjza8-40cR4KvasDU7tV8LOv0vuYX1aBpLMphdXo1NOOY`,
			width: 1600,
		},
	},
	{
		alt: "A guest in red speaking into a microphone beside the stage",
		focal: "72% center",
		src: {
			height: 900,
			url: `${albumImageBase}AP1GczPZoUHd_Ub8E10ex1ODo7T-kYL6gaYNvPJoMXOdiSxlPl-yumR8rnJAtLsjrFepTkeFvimsMDNu8m_iwh1gXTB2yj8CbIQuJe8f4oM-OHp0qhxj2KQ`,
			width: 1600,
		},
	},
	{
		alt: "Guests lined up for the unveiling of The Parenting Shift",
		focal: "46% 24%",
		src: parentingShiftUnveil,
	},
	{
		alt: "Guests gathered outdoors for the launch of Sharing the Word",
		focal: "46% 28%",
		src: sharingWordOutdoorLaunch,
	},
	{
		alt: "Four panelists seated under balloons at the My Money Matters launch",
		focal: "center",
		src: {
			height: 900,
			url: `${albumImageBase}AP1GczOE3TrOYBoC_mQpZWHeBMfH-dKUmARUT1Qtcci_P4AEBQxdjOB-dnwDV7s3gQkcos4Dk5D8zI_LV8KLcHVfrX6pUcZCtMVcFVKszRNe0C2zD85aOXA`,
			width: 1600,
		},
	},
	{
		alt: "A panelist holding a microphone and a book",
		focal: "center 30%",
		src: {
			height: 1600,
			url: `${albumImageBase}AP1GczNUykstXoSmebiuiQxSiVUogeTY4tA51Nh8uowUEgQ4dwy3hGXXwY1dPaOO5bFKVgxckgbsT1PTKfzMJbYx4nY-LwSnTeN0UKKVzb_jphe5ggj4A_o`,
			width: 860,
		},
	},
	{
		alt: "A speaker addressing the book launch audience",
		focal: "39% 28%",
		src: launchKeynote,
	},
	{
		alt: "A guest in a white shirt among attendees at the My Money Matters launch",
		focal: "43% center",
		src: {
			height: 900,
			url: `${albumImageBase}AP1GczOyC_P6-UEyG4DM50tVMHas5yVq_znFMrgQuL37h7hC0nUN9NRgpxB_lqqVZDoZR9vnJhAiJejbIc2SlrNnaD7TRBtA6xmOwefWjrs_4RugwGeJvZM`,
			width: 1600,
		},
	},
	{
		alt: "Guests posing at the launch of The Parenting Shift",
		focal: "36% 22%",
		src: parentingShiftAuthors,
	},
	{
		alt: "Guests standing among rows of chairs beside the stage",
		focal: "66% center",
		src: {
			height: 900,
			url: `${albumImageBase}AP1GczOjs5MP92y3OBTliHc8LVvrgqfQWeueIzp3dBRQcXFe7ZHl-YYBCx_ZbqIdT5VQFzmOiOg3UYPnR3hqMDvUu_qUb6BEaDDkWhfg71kdjQqjIup3Jpo`,
			width: 1600,
		},
	},
	{
		alt: "A speaker at the launch of Praise Deserving",
		focal: "44% 26%",
		src: praiseDeservingKeynote,
	},
	{
		alt: "Guests standing along the red carpet at the My Money Matters launch",
		focal: "center",
		src: {
			height: 900,
			url: `${albumImageBase}AP1GczMIspv4iyENumnDh58vo55bxa6NTitaF12XFO8T75rxjdTTwDYk62mLyxSwQlgSzoRv93tqQq2u1egNbP2bmmjEnG01s5xVt7Zu2pMlKjGjw2g8hDg`,
			width: 1600,
		},
	},
	{
		alt: "A guest speaking into a microphone at a book launch",
		focal: "48% 22%",
		src: launchSpeaker,
	},
	{
		alt: "Attendees listening from the front rows",
		focal: "70% center",
		src: {
			height: 900,
			url: `${albumImageBase}AP1GczOhN-FMEnN1VYsXEcnWKLygoaGrQW1LzKbnuA2ux3tFOMSQKuKCZ6Ze_udx52xRiNXcO4hpOfV8T-U0r0-JAX220FUxs7c5pYQqIbSxAPWnpTsn3YI`,
			width: 1600,
		},
	},
	{
		alt: "Two speakers onstage at the My Money Matters launch",
		focal: "35% 28%",
		src: launchAuthor,
	},
	{
		alt: "A speaker with a microphone at the My Money Matters launch",
		focal: "50% 24%",
		src: myMoneyMattersReading,
	},
	{
		alt: "A speaker in a red suit at the My Money Matters launch",
		focal: "50% 22%",
		src: launchReading,
	},
	{
		alt: "Three panelists seated in front of the My Money Matters backdrop",
		focal: "center",
		src: {
			height: 933,
			url: `${albumImageBase}AP1GczP65RPMBdEgITaCKGVAtCCanhkxaqn2BgzE5IP5AU5qEpZWu75t9j7PZqGB9GFZzFfzbE4hmrhn_gi_G6TVEYhfKHuuVfnF-XULV6IlJZtdvCLkTMA`,
			width: 1600,
		},
	},
];
