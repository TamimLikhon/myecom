interface Props{
	msg: string
}
export default function ScrollMsg({ msg }: Props) {
	return (
		<h1 className='w-full text-center text-2xl text-red-400 mt-6'>{msg}</h1>
	);
}
