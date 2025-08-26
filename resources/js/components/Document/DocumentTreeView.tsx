import React from 'react';
import { ChevronRight, FolderIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TreeItem {
    id: number;
    name: string;
    children?: TreeItem[];
}

interface DocumentTreeViewProps {
    data: TreeItem[];
}

export default function DocumentTreeView({ data }: DocumentTreeViewProps) {
    const [expandedItems, setExpandedItems] = React.useState<number[]>([]);

    const toggleItem = (id: number) => {
        setExpandedItems(current =>
            current.includes(id)
                ? current.filter(itemId => itemId !== id)
                : [...current, id]
        );
    };

    const renderTreeItems = (items: TreeItem[], level = 0) => {
        return items.map((item) => {
            const isExpanded = expandedItems.includes(item.id);
            const hasChildren = item.children && item.children.length > 0;

            return (
                <div key={item.id} style={{ paddingLeft: `${level * 12}px` }}>
                    <button
                        onClick={() => toggleItem(item.id)}
                        className={cn(
                            "w-full flex items-center px-2 py-1 text-sm rounded-sm hover:bg-accent/10 transition-colors",
                            isExpanded && "bg-accent/5"
                        )}
                    >
                        <ChevronRight 
                            className={cn(
                                "h-4 w-4 mr-1 text-muted-foreground transition-transform",
                                isExpanded && "rotate-90"
                            )}
                        />
                        <FolderIcon className="h-4 w-4 mr-2 text-primary" />
                        <span className="truncate">{item.name}</span>
                    </button>
                    {isExpanded && hasChildren && (
                        <div className="mt-1">
                            {renderTreeItems(item.children!, level + 1)}
                        </div>
                    )}
                </div>
            );
        });
    };

    return (
        <div className="py-1">
            {renderTreeItems(data)}
        </div>
    );
} 