import {useEffect} from "react";

const options = {
    // ws or wss
    protocol: 'ws',
    host: 'localhost',
    clientId: 'emqx_react_' + Math.random().toString(16).substring(2, 8),
    // ws -> 8083; wss -> 8084
    port: 9001,
    /**
     * By default, EMQX allows clients to connect without authentication.
     * https://docs.emqx.com/en/enterprise/v4.4/advanced/auth.html#anonymous-login
     */
    username: 'emqx_test',
    password: 'emqx_test',
}

const Connection = ({ connect, disconnect}) => {
    const url = `${options.protocol}://${options.host}:${options.port}/mqtt`
    useEffect(() => {
        connect(url, {
            clientId: options.clientId,
            username: options.username,
            password: options.password,
            clean: true,
            reconnectPeriod: 1000,
            connectTimeout: 30 * 1000
        })
    }, [url]);

    return (
        <p>connection</p>
    )
}

export default Connection