export const LAB1_MODULES = [
  {
    id: 'l1-mission',
    step: '01',
    path: '/',
    shortTitle: 'Mission Brief',
    title: 'Mission Brief & Physics Simulation Basics',
    minutes: 3,
  },
  {
    id: 'l1-libraries',
    step: '02',
    path: '/libraries',
    shortTitle: 'NumPy & MPL',
    title: 'Minimalist NumPy & Matplotlib Lab',
    minutes: 4,
  },
  {
    id: 'l1-discretization',
    step: '03',
    path: '/discretization',
    shortTitle: 'Discretization',
    title: 'Continuous World vs. Discrete Computer',
    minutes: 3,
  },
  {
    id: 'l1-projectile',
    step: '04',
    path: '/projectile',
    shortTitle: 'Projectile & Anim',
    title: 'Interactive Projectile Simulator & FuncAnimation X-Ray',
    minutes: 6,
  },
  {
    id: 'l1-drill',
    step: '05',
    path: '/drill',
    shortTitle: 'Exam Drill',
    title: '10-Question Exam Simulator & Validation Checklist',
    minutes: 4,
  },
];

export const LAB2_MODULES = [
  {
    id: 'l2-euler',
    step: '01',
    path: '/lab2',
    shortTitle: 'Euler Basics',
    title: 'Euler Method: Differential Equations to Numerical Updates',
    minutes: 4,
  },
  {
    id: 'l2-convergence',
    step: '02',
    path: '/lab2/euler-code',
    shortTitle: 'Code & Error',
    title: 'Euler Loop, Step-Size Convergence & Exact Comparison',
    minutes: 4,
  },
  {
    id: 'l2-jerk',
    step: '03',
    path: '/lab2/jerk',
    shortTitle: 'Jerk & Subplots',
    title: 'Introduction to Jerk & 2×2 Subplot Grids',
    minutes: 3,
  },
  {
    id: 'l2-collision',
    step: '04',
    path: '/lab2/collision',
    shortTitle: '1D Collision',
    title: '1D Elastic Collision Simulator & FuncAnimation X-Ray',
    minutes: 5,
  },
  {
    id: 'l2-drill',
    step: '05',
    path: '/lab2/drill',
    shortTitle: 'Exam Drill',
    title: 'Lab 2 Validation Checklist & 10-Question Exam Simulator',
    minutes: 4,
  },
];

// Kept for backward compatibility if anything imports MODULES directly
export const MODULES = LAB1_MODULES;

export function getLabForPath(pathname) {
  if (pathname.startsWith('/lab2')) return 'lab2';
  return 'lab1';
}

export function getModulesForLab(labId) {
  return labId === 'lab2' ? LAB2_MODULES : LAB1_MODULES;
}
