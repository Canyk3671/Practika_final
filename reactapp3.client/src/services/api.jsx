const API_BASE_URL = "https://localhost:7017/api";

export const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE_URL}/stats/upload`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Ошибка загрузки: ${response.statusText}`);
    }

    return await response.json();
};

export const getGeneralStats = async () => {
    const response = await fetch(`${API_BASE_URL}/stats`);

    if (!response.ok) {
        throw new Error(`Ошибка получения статистики: ${response.statusText}`);
    }

    return await response.json();
};

export const getStatsByType = async (type) => {
    const response = await fetch(`${API_BASE_URL}/stats/by-type?type=${encodeURIComponent(type)}`);

    if (!response.ok) {
        throw new Error(`Ошибка получения статистики по типу: ${response.statusText}`);
    }

    return await response.json();
};

export const getStatsByChannel = async (channel) => {
    const response = await fetch(`${API_BASE_URL}/stats/by-channel?channel=${channel}`);

    if (!response.ok) {
        throw new Error(`Ошибка получения статистики по каналу: ${response.statusText}`);
    }

    return await response.json();
};

export const getStatsByTemperature = async (temp) => {
    const response = await fetch(`${API_BASE_URL}/stats/by-temperature?temp=${temp}`);

    if (!response.ok) {
        throw new Error(`Ошибка получения статистики по температуре: ${response.statusText}`);
    }

    return await response.json();
};

// Добавляем новые функции для получения всех данных
export const getAllChannelsStats = async () => {
    const channels = [13, 15, 20, 22];
    const results = [];

    for (const channel of channels) {
        try {
            const data = await getStatsByChannel(channel);
            results.push({
                channel,
                ...data
            });
        } catch (error) {
            console.warn(`Не удалось получить данные для канала ${channel}:`, error);
        }
    }

    return results;
};

export const getAllTemperaturesStats = async () => {
    const temperatures = [-60, 25, 60];
    const results = [];

    for (const temp of temperatures) {
        try {
            const data = await getStatsByTemperature(temp);
            results.push({
                temperature: temp,
                ...data
            });
        } catch (error) {
            console.warn(`Не удалось получить данные для температуры ${temp}:`, error);
        }
    }

    return results;
};