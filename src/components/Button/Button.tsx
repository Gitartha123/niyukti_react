interface button{
    text:string
}

const Button = ({text}:button) => {
    return (
        <button
            className="
                                w-full rounded-xl
                                bg-blue-900 dark:bg-blue-700
                                px-4 py-3
                                font-medium text-white
                                hover:bg-blue-800
                                dark:hover:bg-blue-600
                                "
        >
             {text}
        </button>
    )
}

export default Button
