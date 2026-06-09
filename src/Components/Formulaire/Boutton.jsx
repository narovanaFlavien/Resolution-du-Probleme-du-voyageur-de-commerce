const colorMap = {
  blue:   { bg: 'bg-blue-600',   hover: 'hover:bg-blue-700'   },
  red:    { bg: 'bg-red-600',    hover: 'hover:bg-red-700'    },
  green:  { bg: 'bg-green-600',  hover: 'hover:bg-green-700'  },
  yellow: { bg: 'bg-yellow-600', hover: 'hover:bg-yellow-700' },
  gray:   { bg: 'bg-gray-600',   hover: 'hover:bg-gray-700'   },
};

function Bouton({ label, onClick = ()=>{}, disabled, className, color='blue', Icone, ...props }){

    function handleClick(){
        onClick()
    }
    const colors = colorMap[color] ?? colorMap.blue

    return <>
        {/* <button onClick={handleClick} disabled={disabled} {...props} >{ label }</button> */}
        <button onClick={handleClick} disabled={disabled} {...props} className={`flex items-center justify-center px-4 py-2 gap-1 text-sm text-white ${colors.bg} rounded-md ${colors.hover} transition-colors font-medium cursor-pointer ${className}`}>
            { Icone && Icone }
            
            { label }
        </button>
    </>
}

export default Bouton;