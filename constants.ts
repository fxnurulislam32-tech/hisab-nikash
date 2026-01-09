
import { ExpenseCategory } from './types';

export const CATEGORIES: ExpenseCategory[] = ['খাবার', 'যাতায়াত', 'বাসা ভাড়া', 'কেনাকাটা', 'অন্যান্য'];

export const BANGLA_NUMBERS: { [key: string]: string } = {
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
};

export const STORAGE_KEY_TRANSACTIONS = 'hishab_kitab_transactions';
export const STORAGE_KEY_USER = 'hishab_kitab_user';

export const APP_NAME = "হিসাব কিতাব";
