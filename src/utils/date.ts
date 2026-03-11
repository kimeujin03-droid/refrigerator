import { format } from 'date-fns';

export const todayISO = () => format(new Date(), 'yyyy-MM-dd');
export const formatDate = (value?: string) => (value ? format(new Date(value), 'yyyy.MM.dd') : '-');
export const formatDateTime = (value?: string) => (value ? format(new Date(value), 'yyyy.MM.dd HH:mm') : '-');
