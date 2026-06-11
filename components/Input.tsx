import { MdErrorOutline } from 'react-icons/md';
import type { InputHTMLAttributes } from 'react';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'name' | 'className' | 'placeholder' | 'required'> {
	labelAttr?: string;
	typeAttr?: InputHTMLAttributes<HTMLInputElement>['type'];
	nameAttr: string;
	classAttr?: string;
	placeholderAttr?: string;
	requiredAttr?: boolean;
	errorAttr?: string;
}

export default function Input({
	labelAttr,
	typeAttr = 'text',
	nameAttr,
	classAttr = '',
	placeholderAttr = '',
	requiredAttr = false,
	errorAttr = '',
	...props
}: Props) {
	return (
		<label className='form-control'>
			{labelAttr && (
				<div className='label px-0!'>
					<span className='label-text'>{labelAttr}</span>
				</div>
			)}
			<div className='relative'>
				<input
					className={`block bg-slate-700 outline-none rounded-md placeholder:text-sm placeholder:text-[#989DBB] focus:ring-0! focus:border px-4 py-3 ${classAttr} ${
						errorAttr ? 'border border-red-500' : ''
					}`}
					type={typeAttr}
					name={nameAttr}
					placeholder={placeholderAttr}
					required={requiredAttr}
					{...props}
				/>
			</div>
			{errorAttr && (
				<div className='label px-0!'>
					<span className='label-text text-red-500'>
						<MdErrorOutline className='inline me-2' />
						{errorAttr}
					</span>
				</div>
			)}
		</label>
	);
}
