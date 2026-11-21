export class Helper{
  static makeSlugFromString = (text: string): string => {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace('đ/g', 'd')
      .replace('Đ/g', 'd')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    }

    static generateCouponCode(length: number = 8): string {
      const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = 'CP-';
      for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
      }
      return result;
    }

    static readonly NumericTransformer = {
      to: (data: number): number => data,
      from: (data: string | null ): number => data ? parseFloat(data) : 0
    }
}

export default Helper;