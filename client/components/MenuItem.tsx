import type { IconType } from 'react-icons';

interface Props {
	Title: string;
	ExtraStyles?: string;
	Icon: IconType;
	onClickFunction?: () => void;
}

export default function MenuItem({
	Icon,
	Title,
	onClickFunction,
	ExtraStyles = '',
}: Props) {
	return (
		<div
			className={`flex flex-col items-center justify-center gap-3 w-40 h-36 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 cursor-pointer transition-all duration-200 p-4 ${ExtraStyles}`}
			onClick={onClickFunction}>
			<div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-50">
				<Icon className="text-blue-600 h-6 w-6" />
			</div>
			<h3 className="text-gray-800 font-semibold text-sm text-center leading-tight">{Title}</h3>
		</div>
	);
}
