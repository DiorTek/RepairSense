const names = ["Electrical","Plumbing","IT/Network","Others"];
export function categoryName(value: string) {
  const key = value.toLowerCase().replace(/\s/g,"");
  return names.find(name => name.toLowerCase() === (key === "other" ? "others" : key));
}
