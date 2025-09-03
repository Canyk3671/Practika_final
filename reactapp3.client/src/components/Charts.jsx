import React, { useState, useEffect } from 'react';
import {
    getGeneralStats,
    getStatsByChannel,
    getStatsByTemperature
} from '../services/api';

const Charts = () => {
    const [generalStats, setGeneralStats] = useState(null);
    const [channelData, setChannelData] = useState([]);
    const [temperatureData, setTemperatureData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchChartData = async () => {
            try {
                setLoading(true);

                const stats = await getGeneralStats();
                setGeneralStats(stats);

                const channels = [13, 15, 20, 22];
                const channelStats = [];

                for (const channel of channels) {
                    try {
                        const data = await getStatsByChannel(channel);
                        if (data && data.count > 0) {
                            channelStats.push({
                                channel,
                                averageTHD: data.averageTHD,
                                medianTHD: data.medianTHD,
                                count: data.count
                            });
                        }
                    } catch (error) {
                        console.warn(`Нет данных для канала ${channel}`);
                    }
                }
                setChannelData(channelStats);

                const temperatures = [-60, 25, 60];
                const tempStats = [];

                for (const temp of temperatures) {
                    try {
                        const data = await getStatsByTemperature(temp);
                        if (data && data.count > 0) {
                            tempStats.push({
                                temperature: temp,
                                averageTHD: data.averageTHD,
                                medianTHD: data.medianTHD,
                                count: data.count
                            });
                        }
                    } catch (error) {
                        console.warn(`Нет данных для температуры ${temp}`);
                    }
                }
                setTemperatureData(tempStats);

            } catch (error) {
                console.error('Ошибка загрузки данных:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchChartData();
    }, []);

    const renderBarChart = (data, title, valueKey, color) => {
        const maxValue = Math.max(...data.map(item => item[valueKey])) * 1.2;

        return (
            <div className="simple-chart">
                <h4>{title}</h4>
                <div className="chart-bars">
                    {data.map((item, index) => (
                        <div key={index} className="chart-bar">
                            <div className="bar-label">
                                {item.channel ? `Канал ${item.channel}` : `${item.temperature}°C`}
                            </div>
                            <div className="bar-container">
                                <div
                                    className="bar-fill"
                                    style={{
                                        width: `${(item[valueKey] / maxValue) * 100}%`,
                                        backgroundColor: color
                                    }}
                                >
                                    <span className="bar-value">{item[valueKey].toFixed(2)}</span>
                                </div>
                            </div>
                            <div className="bar-count">({item.count})</div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    if (loading) {
        return <div className="loading">Загрузка данных для графиков...</div>;
    }

    return (
        <div className="charts-container">
            <h2>Визуализация статистики тестовых данных</h2>

            {generalStats && (
                <div className="stats-summary">
                    <h3>Общая статистика по всем данным</h3>
                    <div className="stats-grid">
                        <div className="stat-item">
                            <span className="stat-label">Всего тестов:</span>
                            <span className="stat-value">{generalStats.count.toLocaleString()}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Средний КНИ:</span>
                            <span className="stat-value">{generalStats.averageTHD?.toFixed(2)}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Медиана КНИ:</span>
                            <span className="stat-value">{generalStats.medianTHD?.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            )}

            <div className="charts-grid">
                {channelData.length > 0 && (
                    <div className="chart-section">
                        <h3>Распределение КНИ по каналам</h3>
                        <div className="charts-row">
                            {renderBarChart(channelData, 'Средний КНИ', 'averageTHD', '#3498db')}
                            {renderBarChart(channelData, 'Медиана КНИ', 'medianTHD', '#e74c3c')}
                        </div>
                    </div>
                )}

                {temperatureData.length > 0 && (
                    <div className="chart-section">
                        <h3>Зависимость КНИ от температуры</h3>
                        <div className="charts-row">
                            {renderBarChart(
                                temperatureData.map(item => ({
                                    temperature: item.temperature,
                                    averageTHD: item.averageTHD,
                                    count: item.count
                                })),
                                'Средний КНИ по температурам',
                                'averageTHD',
                                '#2ecc71'
                            )}
                        </div>
                    </div>
                )}
            </div>

            {(channelData.length === 0 && temperatureData.length === 0) && (
                <div className="no-data">
                    <h3>Нет данных для отображения графиков</h3>
                    <p>Данные успешно загружены (показано в Network), но нет информации для указанных фильтров.</p>
                    <div className="data-info">
                        <h4>Информация о загруженных данных:</h4>
                        <p>Общее количество тестов: {generalStats?.count.toLocaleString()}</p>
                        <p>Средний КНИ: {generalStats?.averageTHD?.toFixed(2)}</p>
                        <p>Попробуйте проверить данные для других каналов или температур.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Charts;