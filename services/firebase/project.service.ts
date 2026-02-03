// Firebase Project Service
// Manages solar installation projects

import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    query,
    where,
    getDocs,
    orderBy,
    Timestamp,
    arrayUnion
} from 'firebase/firestore';
import { db } from '../../config/firebase.config';
import { ProjectData } from '../../types';

/**
 * Create a new project
 */
export const createProject = async (
    projectData: Omit<ProjectData, 'projectId' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
    try {
        const projectRef = doc(collection(db, 'projects'));
        const projectId = projectRef.id;

        const project: ProjectData = {
            ...projectData,
            projectId,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        };

        await setDoc(projectRef, project);
        return projectId;
    } catch (error: any) {
        console.error('Error creating project:', error);
        throw new Error('Failed to create project');
    }
};

/**
 * Get project by ID
 */
export const getProject = async (projectId: string): Promise<ProjectData | null> => {
    try {
        const projectRef = doc(db, 'projects', projectId);
        const projectSnap = await getDoc(projectRef);

        if (projectSnap.exists()) {
            return projectSnap.data() as ProjectData;
        }
        return null;
    } catch (error: any) {
        console.error('Error getting project:', error);
        throw new Error('Failed to get project');
    }
};

/**
 * Update project status
 */
export const updateProjectStatus = async (
    projectId: string,
    status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
): Promise<void> => {
    try {
        const projectRef = doc(db, 'projects', projectId);
        const updateData: any = {
            status,
            updatedAt: Timestamp.now()
        };

        // Set completion date if status is COMPLETED
        if (status === 'COMPLETED') {
            updateData['timeline.completionDate'] = Timestamp.now();
        }

        await updateDoc(projectRef, updateData);
    } catch (error: any) {
        console.error('Error updating project status:', error);
        throw new Error('Failed to update project status');
    }
};

/**
 * Add proof document to project
 */
export const addProofDocument = async (
    projectId: string,
    documentUrl: string
): Promise<void> => {
    try {
        const projectRef = doc(db, 'projects', projectId);
        await updateDoc(projectRef, {
            proofDocs: arrayUnion(documentUrl),
            updatedAt: Timestamp.now()
        });
    } catch (error: any) {
        console.error('Error adding proof document:', error);
        throw new Error('Failed to add proof document');
    }
};

/**
 * Get projects by user ID
 */
export const getProjectsByUser = async (userId: string): Promise<ProjectData[]> => {
    try {
        const projectsRef = collection(db, 'projects');
        const q = query(
            projectsRef,
            where('userId', '==', userId),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);

        const projects: ProjectData[] = [];
        querySnapshot.forEach((doc) => {
            projects.push(doc.data() as ProjectData);
        });

        return projects;
    } catch (error: any) {
        console.error('Error getting projects by user:', error);
        throw new Error('Failed to get projects by user');
    }
};

/**
 * Get projects by vendor ID
 */
export const getProjectsByVendor = async (vendorId: string): Promise<ProjectData[]> => {
    try {
        const projectsRef = collection(db, 'projects');
        const q = query(
            projectsRef,
            where('vendorId', '==', vendorId),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);

        const projects: ProjectData[] = [];
        querySnapshot.forEach((doc) => {
            projects.push(doc.data() as ProjectData);
        });

        return projects;
    } catch (error: any) {
        console.error('Error getting projects by vendor:', error);
        throw new Error('Failed to get projects by vendor');
    }
};

/**
 * Update project timeline
 */
export const updateProjectTimeline = async (
    projectId: string,
    timeline: {
        startDate?: Date;
        estimatedCompletion?: Date;
    }
): Promise<void> => {
    try {
        const projectRef = doc(db, 'projects', projectId);
        const updateData: any = {
            updatedAt: Timestamp.now()
        };

        if (timeline.startDate) {
            updateData['timeline.startDate'] = Timestamp.fromDate(timeline.startDate);
        }
        if (timeline.estimatedCompletion) {
            updateData['timeline.estimatedCompletion'] = Timestamp.fromDate(timeline.estimatedCompletion);
        }

        await updateDoc(projectRef, updateData);
    } catch (error: any) {
        console.error('Error updating project timeline:', error);
        throw new Error('Failed to update project timeline');
    }
};

/**
 * Get all projects (admin only)
 */
export const getAllProjects = async (): Promise<ProjectData[]> => {
    try {
        const projectsRef = collection(db, 'projects');
        const q = query(projectsRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        const projects: ProjectData[] = [];
        querySnapshot.forEach((doc) => {
            projects.push(doc.data() as ProjectData);
        });

        return projects;
    } catch (error: any) {
        console.error('Error getting all projects:', error);
        throw new Error('Failed to get all projects');
    }
};
