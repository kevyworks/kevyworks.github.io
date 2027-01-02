import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

type foundItemType = {
  term: string;
  text: string;
  element: Node;
};

export default function SearchInPage() {
  const [params, setParams] = useSearchParams();
  const [found, setFound] = useState<foundItemType[]>([]);
  const [searchTerm, setSearchTerm] = useState<string | null>("");
  const [isSearching, setIsSearching] = useState(false);
  const [hideBox, setHideBox] = useState(true);
  const skey = "search";

  const addFoundItem = (newItem: foundItemType) => {
    setFound((prevItems) => [...prevItems, newItem]);
  };

  // Function to focus/scroll to a text node's parent element
  const focusElement = (node: Node) => {
    const parent = node.parentNode;
    if (parent instanceof HTMLElement) {
      parent.scrollIntoView({ behavior: "smooth", block: "center" });
      // Try to focus the element if it's focusable
      if ((parent as HTMLElement).focus) {
        ;(parent as HTMLElement).focus();
      }
    }
  };

  function highlightAllStrings(searchText: string | null) {
    if (!CSS.highlights || !searchText) return;
    CSS.highlights.clear();

    const query = searchText.trim().toLowerCase();
    if (!query) return;

    setFound([]);
    setIsSearching(true);
    CSS.highlights.clear();

    const treeWalker: TreeWalker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );
    const ranges: Range[] = [];
    let currentNode: Node | null;

    while ((currentNode = treeWalker.nextNode())) {
      const text: any = currentNode?.textContent;
      let startIndex: number = 0;

      while ((startIndex = text.toLowerCase().indexOf(query, startIndex)) !== -1) {
        const range = new Range();

        range.setStart(currentNode, startIndex);
        range.setEnd(currentNode, startIndex + query.length);
        ranges.push(range);

        startIndex += query.length;

        addFoundItem({ term: query, text, element: currentNode });
      }
    }

    // Register the highlight
    const highlight = new Highlight(...ranges);
    CSS.highlights.set("search-results", highlight);

    setIsSearching(false);
  }

  // Handle clicking a found item to focus the element
  const handleItemClick = (element: Node) => {
    focusElement(element);
  };

  // Tailwind-styled popup component that displays found items
  function FoundItemsPopup({
    found,
    onItemClick,
    isSearching,
  }: {
    found: foundItemType[];
    onItemClick: (element: Node) => void;
    isSearching: boolean;
  }) {
    return !hideBox && (
      <div
        role="dialog"
        aria-modal="true"
        className="fixed top-4 right-4 z-50 w-80 max-h-[400px] glass rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 overflow-hidden transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2"
      >
        <div>
          <div className="flex items-center justify-between p-6">
            <h2 className="text-lg font-medium text-white">
              Search Results
            </h2>
            <button
              onClick={() => setFound([])}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close search results"
            >
              <X size={16} />
            </button>
          </div>

          <p className="text-sm text-gray-500 px-6">
            {found.length ? `${found.length} occurrence${(found.length !== 1 ? "s" : "")}` : `No occurrence found for "${searchTerm}".`}
          </p>

          <div
            className="space-y-2 max-h-[300px] overflow-y-auto p-6"
          >
            {(!found || found.length === 0) 
              ? ""
              : found.map((item, index) => (
                <button
                  key={index}
                  onClick={() => onItemClick(item.element)}
                  className="flex w-full text-left items-center rounded-md px-3 py-2 text-sm hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2"
                  aria-label={`Focus result ${index + 1}`}
                >
                  <div
                    className="flex-1 truncate text-gray-700"
                  >
                    {/* <p>{item.term}</p> */}
                    <p>{item.text}</p>
                  </div>
                </button>
              ))
            }
          </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    const searchValue: string | null = params.get(skey);
    if (searchValue) {
      setHideBox(false);
      highlightAllStrings(searchValue);
      setSearchTerm(searchValue);
    } else {
      setHideBox(true);
      setFound([]);
    }
  }, []);

  return (
    <FoundItemsPopup
      found={found}
      onItemClick={handleItemClick}
      isSearching={isSearching}
    />
  );
}