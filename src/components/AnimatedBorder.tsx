export function ModularButton({
    children,
    onDisabled = false,
    onClick,
    roundedValue = '',
    colors = ['#FFFFFF', '#00FFFF', '#8000FF', '#000000', '#FFFFFF00', '#FFFFFF00', '#FFFFFF00'],
    style,
    ...props
}: any) {

    const gradientString = colors.join(', ');

    return (
        <button
            disabled={onDisabled}
            onClick={onClick}
            className={`relative overflow-hidden group ${roundedValue} p-[2px] disabled:cursor-not-allowed`}
            {...props}
        >
            <div className={`absolute inset-0 flex justify-center items-center pointer-events-none z-[-2] overflow-hidden opacity-0 ${onDisabled ? 'group-hover:opacity-0' : 'transition-opacity duration-300 group-hover:opacity-100'}`}>
                <div
                    className="absolute animate-[spin_3s_linear_infinite]"
                    style={{
                        background: `conic-gradient(from 0deg, ${gradientString}, ${colors[0]})`,
                        animationDuration: "2s",
                        width: '200vmax',
                        height: '200vmax',
                    }}
                />
            </div>

            <div className={`flex px-3 py-1.5 relative z-10 w-full h-full ${roundedValue} ${onDisabled ? 'bg-transparent' : 'bg-[#f9eedf] active:scale-95 hover:bg-[#8f8f8f] border border-[#000000]/1'}`}>
                {children}
            </div>

        </button>
    );
};

export function DivColored({
    children,
    roundedValue = '',
    style = '',
    colors = ['#FFFFFF', '#00FFFF', '#8000FF', '#000000', '#FFFFFF00', '#FFFFFF00', '#FFFFFF00'],
    ...props
}: any) {

    const gradientString = colors.join(', ');

    return (
        <>
            <div
                className={`relative overflow-hidden group ${roundedValue} p-[2px]`}
                {...props}
            >
                <div className={`absolute inset-0 flex justify-center items-center pointer-events-none z-[-2] overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100`}>
                    <div
                        className="absolute animate-[spin_3s_linear_infinite]"
                        style={{
                            background: `conic-gradient(from 0deg, ${gradientString}, ${colors[0]})`,
                            animationDuration: "2s",
                            width: '200vmax',
                            height: '200vmax',
                        }}
                    />
                </div>

                <div className={`flex relative z-10 w-full h-full ${roundedValue} ${style}`}>
                    {children}
                </div>

            </div>

        </>
    );
};
