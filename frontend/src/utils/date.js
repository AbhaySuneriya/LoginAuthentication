

export const formateDate = (dataString) => {
    const date  = new Date(dataString);
    if(isNaN(date.getTime())){
        return "Invalide Date"
    }
  return date.toLocaleString("en-US",{
    year: "numeric",
    month: "short",
    day:"numeric",
    hour:"2-digit",
    hour12: true,
})
}


