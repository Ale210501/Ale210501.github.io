import { Spot } from './types';

// We export "Base" spots that will be hydrated with real coordinates in App.tsx
export const BASE_SPOTS: Omit<Spot, 'coords' | 'distance'>[] = [
    {
        id: '1',
        name: 'Central Library - 3rd Floor',
        location: 'Campus Center',
        description: 'A dedicated quiet study zone located on the upper level of the Central Library. Features individual cubicles with power outlets, ergonomic chairs, and panoramic views of the campus green.',
        image: 'https://images.unsplash.com/photo-1568667256549-094345857637?q=80&w=800&auto=format&fit=crop',
        occupancy: 24,
        capacity: 50,
        available: 38,
        status: 'Low',
        type: 'Library',
        amenities: ['Silent Zone', 'Power Outlets', 'High-Speed WiFi', 'Ergonomic Chairs'],
        openUntil: '2 AM',
        history: [
            { time: '10am', value: 10 }, { time: '11am', value: 25 }, { time: '12pm', value: 40 },
            { time: '1pm', value: 35 }, { time: '2pm', value: 24 }, { time: '3pm', value: 30 }
        ],
        reviews: [
            { id: 'r1', userName: 'Sarah J.', userAvatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024d', rating: 5, text: 'Super quiet and the view is amazing. Best place to study for finals.', relativeTime: '2h ago' },
            { id: 'r2', userName: 'Mike T.', userAvatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d', rating: 4, text: 'WiFi is blazing fast, but it gets a bit cold near the windows.', relativeTime: '5h ago' }
        ]
    },
    {
        id: '2',
        name: 'Science Block Commons',
        location: 'North Wing',
        description: 'An open-plan collaborative space situated in the Science Block. Designed for group work with large tables, whiteboards, and vending machines nearby.',
        image: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=800&auto=format&fit=crop',
        occupancy: 65,
        capacity: 20,
        available: 5,
        status: 'Med',
        type: 'Public Hall',
        amenities: ['Group Tables', 'Vending Machines', 'Whiteboards', 'Projector'],
        openUntil: '24/7 Access',
        history: [
            { time: '10am', value: 30 }, { time: '11am', value: 50 }, { time: '12pm', value: 80 },
            { time: '1pm', value: 75 }, { time: '2pm', value: 65 }, { time: '3pm', value: 60 }
        ],
        reviews: [
            { id: 'r3', userName: 'Alex R.', userAvatar: 'https://i.pravatar.cc/150?u=a04258114e29026302d', rating: 4, text: 'Great for group projects. Can get a bit noisy during lunch hours.', relativeTime: '1d ago' }
        ]
    },
    {
        id: '3',
        name: 'The Coffee Lab',
        location: 'Student Union',
        description: 'The most popular cafe on campus. Offers artisanal coffee, pastries, and a bustling atmosphere. While busy, it is a favorite spot for casual studying.',
        image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=800&auto=format&fit=crop',
        occupancy: 92,
        capacity: 40,
        available: 2,
        status: 'High',
        type: 'Cafe',
        amenities: ['Coffee', 'Ambient Noise', 'WiFi', 'Pastries'],
        openUntil: '10 PM',
        history: [
            { time: '10am', value: 50 }, { time: '11am', value: 70 }, { time: '12pm', value: 95 },
            { time: '1pm', value: 98 }, { time: '2pm', value: 92 }, { time: '3pm', value: 90 }
        ],
        reviews: [
            { id: 'r5', userName: 'Jessica L.', userAvatar: 'https://i.pravatar.cc/150?u=a042581f4e29026022d', rating: 5, text: 'Best latte on campus! I love the background noise for studying.', relativeTime: '30m ago' }
        ]
    },
    {
        id: '4',
        name: 'Quiet Pods Zone A',
        location: 'Engineering Building',
        description: 'State-of-the-art soundproof pods designed for video calls, interviews, or intense concentration.',
        image: 'https://images.unsplash.com/photo-1587825140708-faf42e34887b?q=80&w=800&auto=format&fit=crop',
        occupancy: 30,
        capacity: 10,
        available: 7,
        status: 'Low',
        type: 'Pod',
        amenities: ['Soundproof', 'Ergonomic Chair', 'Monitor', 'Adjustable Light'],
        openUntil: '11 PM',
        history: [
            { time: '10am', value: 10 }, { time: '11am', value: 20 }, { time: '12pm', value: 10 },
            { time: '1pm', value: 30 }, { time: '2pm', value: 30 }, { time: '3pm', value: 20 }
        ],
        reviews: [
            { id: 'r8', userName: 'John D.', userAvatar: 'https://i.pravatar.cc/150?u=a042581f4e29026011d', rating: 5, text: 'Lifesaver for my zoom interview. Totally silent.', relativeTime: '1w ago' }
        ]
    },
     {
        id: '5',
        name: 'Downtown Public Library',
        location: 'City Center',
        description: 'A grand municipal library featuring vast archives, high ceilings, and reliable municipal WiFi. A great alternative when campus is full.',
        image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop',
        occupancy: 45,
        capacity: 120,
        available: 66,
        status: 'Med',
        type: 'Library',
        amenities: ['Public Access', 'Printing', 'Cafe Nearby', 'Wheelchair Access'],
        openUntil: '8 PM',
        history: [
            { time: '10am', value: 20 }, { time: '11am', value: 35 }, { time: '12pm', value: 50 },
            { time: '1pm', value: 45 }, { time: '2pm', value: 40 }, { time: '3pm', value: 45 }
        ],
        reviews: [
            { id: 'r9', userName: 'Clara O.', userAvatar: 'https://i.pravatar.cc/150?u=2042581f4e29026704d', rating: 5, text: 'Beautiful architecture and very peaceful.', relativeTime: '3d ago' }
        ]
    }
];

export const ICONS = {
    Library: 'local_library',
    Cafe: 'coffee',
    'Public Hall': 'meeting_room',
    Pod: 'meeting_room', 
    wifi: 'wifi',
    power: 'power',
    quiet: 'volume_off',
    group: 'group',
    schedule: 'schedule'
};