
import type { PageLoad } from './$types';
import { isResourceList, type Resource } from '#lib/week7/resource.ts';

export const load: PageLoad = async ({ fetch }) => {
  let response: Response;

  try {
    response = await fetch('/week7/resources.json');
  } catch {
    return {
      resources: [] as Resource[],
      status: 'network-error',
      message: 'โหลดข้อมูลตัวอย่างไม่สำเร็จ'
    };
  }

  if (!response.ok) {
    return {
      resources: [] as Resource[],
      status: 'http-error',
      message: `HTTP ${response.status}`
    };
  }

  let result: unknown;

  try {
    result = await response.json();
  } catch {
    return {
      resources: [] as Resource[],
      status: 'invalid-data',
      message: 'ข้อมูลตัวอย่างไม่ตรงรูปแบบ'
    };
  }

  if (!isResourceList(result)) {
    return {
      resources: [] as Resource[],
      status: 'invalid-data',
      message: 'ข้อมูลตัวอย่างไม่ตรงรูปแบบ'
    };
  }

  if (result.length === 0) {
    return {
      resources: [],
      status: 'empty',
      message: 'ไม่พบ resources ใน mock'
    };
  }

  return {
    resources: result,
    status: 'ready',
    message: ''
  };
};

