import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { router, usePage } from '@inertiajs/react';

interface PaginationProps {
  baseUrl: string;
  totalItems: number;

}

export default function Pagination({
  baseUrl,
  totalItems,
 
}: PaginationProps) {
    const itemsPerPage = 10;
    const { url } = usePage();
		
    const queryParams = new URLSearchParams(url.split('?')[1] || '');
    const page = parseInt(queryParams.get('page') || '1', 10);
    const from = (page - 1) * itemsPerPage;
    const to = from + itemsPerPage;

    const nextPage = page + 1;
    const nextFrom = from + itemsPerPage;
    const nextTo = to + itemsPerPage;

    const prevPage = page > 1 ? page - 1 : 1;
    const prevFrom = from - itemsPerPage >= 0 ? from - itemsPerPage : 0;
    const prevTo = prevFrom + itemsPerPage;

  return (
    <div className='flex items-center justify-between'>
    <div />
    <div className='flex items-center space-x-2'>
        <div className='text-sm font-medium'>
            <span className='text-muted-foreground'>
                Per Page {from}–{to}
            </span>
        </div>
        <Button
            variant='outline'
            size='icon'
            onClick={() => router.visit(`${baseUrl}?limit=${prevFrom}-${prevTo}&page=${prevPage}`)}
            disabled={page <= 1}
        >
            <ChevronLeft className='h-4 w-4' />
        </Button>
        <Button
            variant='outline'
            size='icon'
            onClick={() => router.visit(`${baseUrl}?limit=${nextFrom}-${nextTo}&page=${nextPage}`)}
            disabled={totalItems < itemsPerPage}
        >
            <ChevronRight className='h-4 w-4' />
        </Button>
    </div>
</div> 
  );
}

