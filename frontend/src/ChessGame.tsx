import { io } from 'socket.io-client'
import { Chessboard } from 'react-chessboard'
import { Chess } from 'chess.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

export function ChessGame() {
    const [game, setGame] = useState(new Chess())
    const socketRef = useRef<ReturnType<typeof io> | null>(null)

    useEffect(() => {
        const socket = io('http://localhost:3000')
        socketRef.current = socket

        socket.on('connect', () => {
            console.log('You connected to the server with the id: ' + socket.id)
        })

        socket.on('received-move', (moveNotation) => {
            console.log('recebeu client', moveNotation)
            setGame((currentGame) => {
                const newGame = new Chess(currentGame.fen())
                newGame.move(moveNotation)
                return newGame
            })
        })

        return () => {
            socket.disconnect()
            socketRef.current = null
        }
    }, [])

    const gameStatus = () => {
        if (game.isCheckmate()) {
            return 'Checkmate'
        }
        if (game.isDraw()) {
            return 'Draw'
        }
        if (game.isStalemate()) {
            return 'Stalemate'
        }
        if (game.isThreefoldRepetition()) {
            return 'Threefold Repetition'
        }
        if (game.isInsufficientMaterial()) {
            return 'Insufficient Material'
        }

        return game.turn() === 'w' ? 'White to move' : 'Black to move'
    }

    const resetGame = () => {
        setGame(new Chess())
    }

    const onDrop = useCallback(({ sourceSquare, targetSquare }: { sourceSquare: string; targetSquare: string | null }) => {
        if (!targetSquare) return false;

        try {
            const move = game.move({ from: sourceSquare, to: targetSquare, promotion: 'q' })

            if (move) {
                setGame(new Chess(game.fen()))
                const moveNotation = { from: sourceSquare, to: targetSquare }

                if (socketRef.current) {
                    socketRef.current.emit('move', moveNotation,)
                    console.log('enviou client', moveNotation)
                }

                return true
            }
        } catch (error) {
            console.log(error)
            return false
        }

        return false
    }, [game])

    const chessboardOptions = {
        allowDragging: true,
        onPieceDrop: onDrop,
        position: game.fen(),
    };

    return (
        <div style={containerStyle}>
            <h1>{gameStatus()}</h1>
            <Chessboard options={chessboardOptions} />
            <button onClick={resetGame}>Reset Game</button>
        </div>
    )
}

const containerStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px'
}