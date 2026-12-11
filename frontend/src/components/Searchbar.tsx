import { LuSearch } from "react-icons/lu";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
};

function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="search">
      <LuSearch className="search-ico" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by title or location"
      />
    </div>
  );
}

export default SearchBar;